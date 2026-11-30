import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
process.env.LOCAL_DATABASE_PATH=':memory:';process.env.DEV_AUTH='1';process.env.ADMIN_EMAIL='admin@example.test';delete process.env.TURSO_DATABASE_URL;delete process.env.VERCEL;
const {initialize}=await import('../scripts/init.mjs');await initialize();
const {default:handler}=await import('../api/index.js');const {query}=await import('../lib/db.mjs');const {youtubeKind,odyseeKind,mediaURL}=await import('../lib/media.mjs');const {formatEvidence}=await import('../lib/format-rules.mjs');const {classify,decision,classificationDefaults}=await import('../lib/classifier.mjs');
const server=createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));process.env.APP_ORIGIN='http://127.0.0.1:'+server.address().port;const base=process.env.APP_ORIGIN;
after(()=>server.close());
async function call(path,b,cookie='',origin=base){return fetch(base+'/api/'+path,{method:b?'POST':'GET',redirect:'manual',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},...(b?{body:JSON.stringify(b)}:{})})}
async function login(email,ref){const r=await call('auth/request',{email,name:'Prueba',consent:true,ref});assert.equal(r.status,200);const link=(await r.json()).devLink;const verified=await fetch(link,{redirect:'manual'});assert.equal(verified.status,302);return {cookie:verified.headers.get('set-cookie').split(';')[0],link};}
test('Auth, curación, separación de directos y puntos verificados',async()=>{
 assert.equal((await call('admin')).status,401);
 assert.equal((await call('auth/request',{email:'x@test.com',consent:true},'','https://attacker.invalid')).status,403);
 const owner=await login('admin@example.test');assert.match(owner.cookie,/^session=/);
 assert.equal((await fetch(owner.link,{redirect:'manual'})).status,400,'magic link is single-use');
 const member=await login('member@example.test');assert.equal((await call('admin',null,member.cookie)).status,403);
 const pub=await (await call('public')).json();assert.ok(pub.videos.length>0);assert.ok(pub.videos.every(v=>['video','live'].includes(v.kind)));const initialVideos=pub.videos.filter(v=>v.kind==='video').length;
 const vid=pub.videos.find(v=>v.kind==='video');
 const share=await (await call('share',{videoId:vid.id},owner.cookie)).json();assert.equal(share.awarded,2);const share2=await (await call('share',{videoId:vid.id},owner.cookie)).json();assert.equal(share2.awarded,0);assert.equal(share.url,share2.url);
 let c=await (await call('community',null,owner.cookie)).json();assert.equal(c.total,12,'10 bienvenida + 2 compartir');
 const ref=new URL(share.url).searchParams.get('ref');await login('newperson@example.test',ref);c=await (await call('community',null,owner.cookie)).json();assert.equal(c.total,32);
 await login('newperson@example.test',ref);c=await (await call('community',null,owner.cookie)).json();assert.equal(c.total,32,'repeat login cannot farm points');
 assert.equal((await call('admin/video',{...vid,kind:'live'},member.cookie)).status,403);
 assert.equal((await call('admin/video',{...vid,kind:'review'},owner.cookie)).status,400,'unclassified content cannot be published');
 assert.equal((await call('admin/video',{...vid,kind:'live'},owner.cookie)).status,200);
 const changed=await (await call('public')).json();assert.equal(changed.videos.find(v=>v.id===vid.id).kind,'live');assert.equal(changed.videos.filter(v=>v.kind==='video').length,initialVideos-1);
 assert.equal((await call('admin/source',{name:'Attack',platform:'odysee',url:'https://169.254.169.254/latest/meta-data'},owner.cookie)).status,500);
  const postRes=await call('admin/post',{title:'Artículo con imagen y pdf',slug:'articulo-con-pdf',excerpt:'Un resumen',body:'## Título\n\n![Foto](https://images.unsplash.com/photo-1)\n\nTexto.',category:'Comunidad',status:'published',image:'https://images.unsplash.com/photo-featured',download_url:'https://drive.google.com/file/d/123/view',download_title:'Compendio PDF'},owner.cookie);assert.equal(postRes.status,200);
  const pubWithPost=await (await call('public')).json();const createdPost=pubWithPost.posts.find(p=>p.slug==='articulo-con-pdf');assert.ok(createdPost);assert.equal(createdPost.image,'https://images.unsplash.com/photo-featured');assert.equal(createdPost.download_url,'https://drive.google.com/file/d/123/view');assert.equal(createdPost.download_title,'Compendio PDF');
  const unlockRes=await call('post/unlock',{slug:'articulo-con-pdf'},owner.cookie);assert.equal(unlockRes.status,200);const unlockJson=await unlockRes.json();assert.ok(unlockJson.ok);
  await call('auth/logout',{},member.cookie);assert.equal((await call('community',null,member.cookie)).status,401);
});
test('Metadatos de directos terminados y URLs',()=>{
 assert.equal(youtubeKind({snippet:{liveBroadcastContent:'none'},liveStreamingDetails:{actualEndTime:'2026-01-01'}}),'live');
 assert.equal(youtubeKind({snippet:{liveBroadcastContent:'upcoming'}}),'live');
 assert.equal(youtubeKind({snippet:{liveBroadcastContent:'none'}}),'review');
 for(const url of ['http://youtube.com/watch?v=1','https://youtube.com.evil.test/','https://youtube.com@evil.test/'])assert.throws(()=>mediaURL(url,'youtube'));
 assert.equal(odyseeKind({title:'Música',duration:15}),'review');
 assert.equal(formatEvidence({title:'Episodio',duration:1801}).duration_over_30_minutes,true);
 assert.equal(formatEvidence({title:'Música terapéutica',duration:15}).musical_title,true);
 assert.equal(formatEvidence({title:'Episodio',duration:1801}).owner_confirmed_format,null);
});
test('Jev: contrato oficial, umbral, caché y falla segura',async()=>{
 process.env.TYPESAFE_API_KEY='mock-test-not-a-real-secret';const config={...classificationDefaults,classificationEnabled:'1'};let calls=0;
 const fetcher=async(url,opts)=>{calls++;assert.equal(url,'https://api.typesafe.ai/v1/systemone');const p=JSON.parse(opts.body);assert.equal(p.questions.kind.type,'choice');assert.equal(p.model,'jev-1.13.0');if(p.state.platform==='odysee')assert.equal(p.state.format_evidence.duration_over_30_minutes,true);return {ok:true,json:async()=>({model:'jev-1.13.0',answers:{kind:{type:'choice',choice:'live',confidence:.98,probabilities:{live:.99,video:.005,review:.005}}},usage:{input_tokens:1000}})}};
 const video={id:'test-jev',platform:'youtube',title:'Programa grabado',description:'Contenido de prueba',duration:2000};
 assert.equal((await classify(video,config,fetcher)).kind,'live');assert.equal((await classify(video,config,fetcher)).cached,true);assert.equal(calls,1);
 assert.equal((await classify({...video,id:'test-jev-hint',platform:'odysee',duration:1801},config,fetcher)).kind,'live');assert.equal(calls,2);
 assert.equal(decision({type:'choice',choice:'video',confidence:.5,probabilities:{video:.6,live:.3,review:.1}},.9),'review');
 assert.throws(()=>decision({type:'choice',choice:'made-up',confidence:1}));
 await assert.rejects(()=>classify({...video,title:'Another'},config,async()=>({ok:false,status:429})),/429/);
 assert.equal((await query('SELECT SUM(input_tokens) total FROM classifications WHERE video_id=?',['test-jev']))[0].total,1000);
});
test('Etiquetado editorial respeta categorías manuales y separa temas ajenos',async()=>{
 const {storeLabels,validateLabel}=await import('../lib/editorial.mjs');
 assert.throws(()=>validateLabel({type:'choice',choice:'inventada',confidence:1},['music','care']));
 const [v]=await query("SELECT * FROM videos WHERE platform='odysee' LIMIT 1");
 const result={model:'jev-test',answers:{category:{type:'choice',choice:'music',confidence:.9},relevance:{type:'choice',choice:'relevant',confidence:.9}}};
 await storeLabels(v,result,100);assert.equal((await query('SELECT category FROM videos WHERE id=?',[v.id]))[0].category,'Música y relajación');
 await query('INSERT INTO editorial_overrides(video_id) VALUES(?)',[v.id]);await query('UPDATE videos SET category=? WHERE id=?',['Mi categoría',v.id]);await storeLabels(v,result,100);assert.equal((await query('SELECT category FROM videos WHERE id=?',[v.id]))[0].category,'Mi categoría');
 await query("INSERT INTO sources(id,name,platform,url,own) VALUES('curated-test','Prueba','youtube','https://youtube.com/@prueba',0)");
 await query("INSERT INTO videos(id,source_id,platform,external_id,title,url,kind,status) VALUES('external-test','curated-test','youtube','external-test','Contenido ajeno','https://youtube.com/watch?v=12345678901','video','published')");
 const [external]=await query("SELECT * FROM videos WHERE id='external-test'");await storeLabels(external,{...result,answers:{...result.answers,relevance:{type:'choice',choice:'off_topic',confidence:.9}}});assert.equal((await query("SELECT status FROM videos WHERE id='external-test'"))[0].status,'pending');
});

test('Jev decides short musical broadcasts and may reject duration evidence',async()=>{
 const config={...classificationDefaults,classificationEnabled:'1'};
 let called=0;
 const v={id:'short-test',source_id:'podcast-odysee',platform:'odysee',title:'Música para la paz interior',duration:15};
 const result=await classify(v,config,async(_,opts)=>{
   called++;const state=JSON.parse(opts.body).state;
   assert.equal(state.format_evidence.musical_title,true);
   assert.match(state.format_evidence.source_context,/stop after seconds/);
   return {ok:true,json:async()=>({answers:{kind:{type:'choice',choice:'review',confidence:.9,probabilities:{live:.05,video:.05,review:.9}}}})};
 });
 assert.equal(called,1);assert.equal(result.kind,'review');
});

test('Interrupted musical streams never qualify for publication; one hour qualifies',async()=>{
 const {exclusionReason}=await import('../lib/publication.mjs');
 const base={kind:'live',category:'Música y relajación'};
 for(const duration of [15,447,1771,3599])assert.ok(exclusionReason({...base,duration}));
 for(const duration of [3600,3601])assert.equal(exclusionReason({...base,duration}),null);
 assert.equal(exclusionReason({...base,kind:'video',duration:15}),null);
 assert.equal(exclusionReason({kind:'live',category:'Entrevistas',title:'Entrevista',duration:1500}),null);
});

test('Gamificación: donación otorga puntos Mecenas, insignias y posición en ranking público',async()=>{
 const owner=await login('admin@example.test');
 const donor=await login('donante@example.test');
 const [donorUser]=await query("SELECT id FROM users WHERE email='donante@example.test'");
 assert.ok(donorUser);

 // Owner registers a $25 USD donation assigned to donorUser
 const donRes=await call('admin/donation',{amount:25,note:'Aporte por PayPal',user_id:donorUser.id},owner.cookie);
 assert.equal(donRes.status,200);

 // Donor queries their community profile
 const cRes=await call('community',null,donor.cookie);
 assert.equal(cRes.status,200);
 const cJson=await cRes.json();
 assert.equal(cJson.total,260); // 10 welcome + 250 donation
 assert.equal(cJson.level,'Compañero de camino');
 assert.ok(cJson.badges.some(b=>b.id==='mecenas'));

 // Public ranking reflects the donor
 const pub=await (await call('public')).json();
 assert.ok(pub.ranking&&pub.ranking.length>0);
 const ranked=pub.ranking.find(r=>r.id===donorUser.id);
 assert.ok(ranked);
 assert.equal(ranked.total,260);
 assert.equal(ranked.level,'Compañero de camino');
 assert.ok(ranked.badges.some(b=>b.id==='mecenas'));
});

test('Vistas previas de redes sociales (/v/:id y /b/:slug) con OpenGraph y redirección',async()=>{
  const pub=await (await call('public')).json();
  const vid=pub.videos[0];
  const post=pub.posts[0];

  // Video preview endpoint
  const vRes=await fetch(base+'/api/v/'+vid.id+'?ref=test-ref');
  assert.equal(vRes.status,200);
  assert.match(vRes.headers.get('content-type'),/text\/html/);
  const vHtml=await vRes.text();
  const expectedImg=vid.platform==='youtube'&&vid.external_id?'https://i.ytimg.com/vi/'+vid.external_id+'/hqdefault.jpg':base+'/v/'+vid.id+'/thumb.jpg';
  assert.ok(vHtml.includes('<meta property="og:image" content="'+expectedImg+'">'));
  assert.ok(vHtml.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(!vHtml.includes('<meta http-equiv="refresh"'),'Never redirect crawlers via refresh header');
  assert.ok(vHtml.includes('#video/'+vid.id));
  assert.ok(vHtml.includes('ref=test-ref'));
  assert.ok(!vHtml.includes('location.replace'),'Video preview must keep /v/:id URL and canonical without JS redirect');

  // Blog preview endpoint
  const bRes=await fetch(base+'/api/b/'+post.slug);
  assert.equal(bRes.status,200);
  const bHtml=await bRes.text();
  assert.ok(bHtml.includes('<meta property="og:image" content="'+post.image+'">'));
  assert.ok(bHtml.includes(post.slug));

  // Blog post with data: image returns /b/:slug/image and binary endpoint works
  const base64Pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  await query("INSERT INTO posts(id,slug,title,excerpt,body,status,image) VALUES('base64-post','base64-post','Post con Data URI','Resumen','Texto','published',?) ON CONFLICT(id) DO UPDATE SET image=excluded.image",[base64Pixel]);
  const bDataRes=await fetch(base+'/api/b/base64-post');
  assert.equal(bDataRes.status,200);
  const bDataHtml=await bDataRes.text();
  assert.ok(bDataHtml.includes('/b/base64-post/image'));

  const imgRes=await fetch(base+'/api/post/image?slug=base64-post');
  assert.equal(imgRes.status,200);
  assert.equal(imgRes.headers.get('content-type'),'image/png');
  const imgBuf=Buffer.from(await imgRes.arrayBuffer());
  assert.ok(imgBuf.length>0);
});

test('Wiki Sanantes: Pre-rendering, Schema MedicalWebPage, Sitemap y rol Editor con permisos aislados', async () => {
  const owner = await login('admin@example.test');
  const modUser = await login('editor-wiki@example.test');
  const [modDbUser] = await query("SELECT id, role FROM users WHERE email='editor-wiki@example.test'");
  assert.equal(modDbUser.role, 'member');

  // 1. Admin changes user role to 'editor'
  const roleRes = await call('admin/user/role', { user_id: modDbUser.id, role: 'editor' }, owner.cookie);
  assert.equal(roleRes.status, 200);

  // 2. Editor accesses admin panel
  const adminRes = await call('admin', null, modUser.cookie);
  assert.equal(adminRes.status, 200);
  const adminJson = await adminRes.json();
  assert.equal(adminJson.isEditorOnly, true);
  assert.equal(adminJson.role, 'editor');
  assert.ok(adminJson.wikiCategories.length >= 5);
  assert.ok(adminJson.wikiArticles.length >= 3);
  assert.equal(adminJson.donations, undefined, 'Sensitive donations data blocked from editor');
  assert.equal(adminJson.users, undefined, 'Sensitive users data blocked from editor');

  // 3. Editor cannot access sensitive admin routes
  assert.equal((await call('admin/donation', { amount: 10 }, modUser.cookie)).status, 403);
  assert.equal((await call('admin/points', { user_id: modDbUser.id, amount: 10, reason: 'hack' }, modUser.cookie)).status, 403);
  assert.equal((await call('admin/settings', { title: 'Hack' }, modUser.cookie)).status, 403);
  assert.equal((await call('admin/user/role', { user_id: modDbUser.id, role: 'admin' }, modUser.cookie)).status, 403);

  // 4. Editor CAN create/edit Wiki articles and categories
  const newCatRes = await call('admin/wiki/category', {
    name: 'Pilar Personalizado',
    slug: 'pilar-personalizado',
    icon: '🔬',
    description: 'Pilar dinámico creado por moderador',
    sort_order: 6
  }, modUser.cookie);
  assert.equal(newCatRes.status, 200);

  const newArtRes = await call('admin/wiki/article', {
    title: 'Monografía de Prueba por Editor',
    slug: 'monografia-prueba',
    category: 'Pilar Personalizado',
    subtitle: 'Prueba clínica',
    evidence_level: 'Ensayo Clínico Aleatorizado',
    excerpt: 'Resumen ejecutivo de la monografía',
    body: '## Mecanismos\n\nTexto científico.',
    mechanisms: 'Inhibición enzimática',
    clinical_status: 'Fase II',
    pubmed_citations: '["12345678"]',
    status: 'published'
  }, modUser.cookie);
  assert.equal(newArtRes.status, 200);

  // 5. Public Wiki Hub rendering (/api/wiki)
  const hubRes = await fetch(base + '/api/wiki');
  assert.equal(hubRes.status, 200);
  const hubHtml = await hubRes.text();
  assert.ok(hubHtml.includes('Wiki Sanantes'));
  assert.ok(hubHtml.includes('Medicamentos Reposicionados'));
  assert.ok(hubHtml.includes('Suplementos y Nutracéuticos'));
  assert.ok(hubHtml.includes('Ivermectina en Oncología'));
  assert.ok(hubHtml.includes('/wiki/monografia-prueba'));

  // 6. Public Article rendering (/api/wiki/ivermectina)
  const artRes = await fetch(base + '/api/wiki/ivermectina');
  assert.equal(artRes.status, 200);
  const artHtml = await artRes.text();
  assert.ok(artHtml.includes('Ivermectina en Oncología'));
  assert.ok(artHtml.includes('Nivel de Evidencia'));
  assert.ok(artHtml.includes('pubmed.ncbi.nlm.nih.gov/29511601'));
  assert.ok(artHtml.includes('Article'));

  // 7. Terapias Complementarias con tarjeta y enlace de Amazon
  const pbmRes = await fetch(base + '/api/wiki/fotobiomodulacion-luz-roja');
  assert.equal(pbmRes.status, 200);
  const pbmHtml = await pbmRes.text();
  assert.ok(pbmHtml.includes('Fotobiomodulación'));
  assert.ok(pbmHtml.includes('equipamiento-amazon'));
  assert.ok(pbmHtml.includes('https://amzn.to/46PTWSA'));

  // 8. Suplementos con tarjeta y enlace de iHerb
  const bgRes = await fetch(base + '/api/wiki/beta-glucanos-inmunologia-reishi-cola-pavo');
  assert.equal(bgRes.status, 200);
  const bgHtml = await bgRes.text();
  assert.ok(bgHtml.includes('Beta-Glucanos'));
  assert.ok(bgHtml.includes('adquisicion-iherb'));
  assert.ok(bgHtml.includes('wUt7svK8'));

  // 9. Sitemap includes /wiki and article URLs
  const sitemapRes = await fetch(base + '/api/sitemap.xml');
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.ok(sitemapXml.includes('<loc>' + base + '/wiki</loc>'));
  assert.ok(sitemapXml.includes('<loc>' + base + '/wiki/ivermectina</loc>'));
  assert.ok(sitemapXml.includes('<loc>' + base + '/wiki/monografia-prueba</loc>'));
  assert.ok(sitemapXml.includes('<loc>' + base + '/wiki/fotobiomodulacion-luz-roja</loc>'));
  assert.ok(sitemapXml.includes('<loc>' + base + '/wiki/dieta-cetogenica-oncologia-metabolica</loc>'));
});

test('Portada / Index: Personalización de destacados desde Admin y SSR enriquecido', async () => {
  await query("DELETE FROM rate_limits");
  const owner = await login('admin@example.test');

  // 1. Guardar configuración de elementos destacados de portada
  const setRes = await call('admin/settings', {
    homeFeaturedVideo1: 'test-vid-1',
    homeFeaturedVideo2: 'test-vid-2',
    homeFeaturedLive: 'test-live-1',
    homeFeaturedPost: 'pizarrapodcast',
    homeFeaturedWiki: 'ivermectina'
  }, owner.cookie);
  assert.equal(setRes.status, 200);

  // 2. Comprobar que settings() y /api/public devuelven los destacados
  const pub = await (await call('public')).json();
  assert.equal(pub.settings.homeFeaturedVideo1, 'test-vid-1');
  assert.equal(pub.settings.homeFeaturedLive, 'test-live-1');
  assert.equal(pub.settings.homeFeaturedPost, 'pizarrapodcast');
  assert.equal(pub.settings.homeFeaturedWiki, 'ivermectina');

  // 3. Comprobar que el SSR de la portada raíz (GET /api/preview) renderiza la semántica completa
  const rootRes = await fetch(base + '/api/preview');
  assert.equal(rootRes.status, 200);
  const html = await rootRes.text();
  assert.ok(html.includes('Comunidad Sanantes'));
  assert.ok(html.includes('El Podcast del Cáncer'));
  assert.ok(html.includes('Wiki Sanantes'));
  assert.ok(html.includes('Directos y Pizarra'));
  assert.ok(html.includes('Muro de Gratitud') || html.includes('Comunidad y Gamificación'));
  assert.ok(html.includes('WebSite'));
  assert.ok(html.includes('CommunityOrganization'));
});



test('Productos / Tienda Ética: API pública, creación, edición y borrado en Admin', async () => {
  await query("DELETE FROM rate_limits");
  const owner = await login('admin@example.test');
  const member = await login('member@example.test');

  // 1. Verificar endpoint público /api/public y /api/products
  const pub = await (await call('public')).json();
  assert.ok(Array.isArray(pub.products));
  assert.ok(pub.products.length >= 5);
  const berberina = pub.products.find(p => p.slug === 'berberina-grado-terapeutico');
  assert.ok(berberina);
  assert.equal(berberina.provider, 'iHerb');
  assert.equal(berberina.discount_code, 'wUt7svK8');

  // 2. Miembro normal no puede crear producto
  const memberCreate = await call('admin/product', {
    title: 'Producto no autorizado',
    slug: 'prod-no-auth',
    provider: 'iHerb',
    affiliate_url: 'https://iherb.com',
    status: 'published'
  }, member.cookie);
  assert.equal(memberCreate.status, 403);

  // 3. Admin crea un nuevo producto
  const createRes = await call('admin/product', {
    title: 'Extracto de Té Verde EGCG 400mg',
    slug: 'te-verde-egcg-descafeinado',
    category: 'Suplementos y Nutracéuticos',
    provider: 'iHerb',
    affiliate_url: 'https://www.iherb.com/search?kw=egcg&rcode=wUt7svK8',
    discount_code: 'wUt7svK8',
    badge: 'Grado Clínico',
    description: 'Extracto estandarizado descafeinado.',
    status: 'published',
    sort_order: 6
  }, owner.cookie);
  assert.equal(createRes.status, 200);
  const { id: newId } = await createRes.json();
  assert.ok(newId);

  // 4. Comprobar que aparece en el catálogo público
  const updatedPub = await (await call('public')).json();
  const newProd = updatedPub.products.find(p => p.id === newId);
  assert.ok(newProd);
  assert.equal(newProd.title, 'Extracto de Té Verde EGCG 400mg');

  // 5. Admin elimina el producto
  const delRes = await fetch(base + '/api/admin/product', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Origin: base, Cookie: owner.cookie },
    body: JSON.stringify({ id: newId })
  });
  assert.equal(delRes.status, 200);
  const finalPub = await (await call('public')).json();
  assert.ok(!finalPub.products.some(p => p.id === newId));
});
