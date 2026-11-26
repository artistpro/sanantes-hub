import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dbPath = fileURLToPath(new URL('../development.sqlite', import.meta.url));
const db = new DatabaseSync(dbPath);

const post = {
  id: 'post-renovacion-pizarra-2026',
  slug: 'renovacion-pizarra-en-vivo-podcast-cancer',
  title: 'Renovación Total de Nuestra Pizarra en Vivo: Ciencia Real, Neurobiología y Arte Nacido de la Resiliencia',
  excerpt: 'Nuestra pizarra 24/7 en YouTube se transforma: dejamos atrás las pinturas clásicas para integrar obras de sobrevivientes de cáncer, fichas técnicas de suplementos con certificación USP y sincronización neurobiológica en vivo.',
  category: 'Comunidad y Esperanza Activa',
  status: 'published',
  image: '/img/blog/pizarra/01_pizarra_general.jpg',
  download_url: '',
  download_title: ''
};

const body = `A las dos y media de la madrugada, cuando el silencio de la casa pesa y los dolores o la incertidumbre sobre el próximo escaneo no te dejan dormir, lo último que necesitas es una pantalla fría llena de gráficos genéricos o promesas vacías.

Quienes nos acompañan a diario en la transmisión 24/7 de **El Podcast del Cáncer** en YouTube lo saben bien: nuestra pizarra informativa nunca se concibió como un simple salvapantallas ni como un elemento de relleno publicitario. Nació con una promesa de refugio: ser un ancla visual, un espacio de calma neurobiológica y una fuente de información médica rigurosa para pacientes, familiares y cuidadores.

Hoy queremos compartir con toda la comunidad una actualización profunda que acabamos de desplegar. Durante semanas nos preguntamos: *¿cómo hacer que cada segundo frente a la pantalla le devuelva al paciente una sensación tangible de agencia, serenidad y control sobre su terreno biológico?*

El resultado es esta nueva versión, rediseñada bajo tres convicciones innegociables: **autenticidad visual, rigor fisiológico sin mitos y arte que verdaderamente sana**.

---

![Pizarra General en Vivo](/img/blog/pizarra/01_pizarra_general.jpg)

---

## 1. El Arte Que Sana: Cuando la Resiliencia Habla en Primera Persona

Durante meses, nuestra galería expuso obras maestras de la pintura universal. Eran piezas hermosas —Monet, Van Gogh, clásicos reconocidos—. Sin embargo, un día nos detuvimos a reflexionar: *¿qué le dice un paisaje decimonónico a una persona que acaba de recibir una noticia devastadora o que está recuperándose de una infusión de quimioterapia?*

Faltaba el puente más sagrado: **el testimonio directo de quienes han caminado exactamente por ese mismo sendero**.

A partir de esta actualización, el 100% de las obras en rotación nacen de programas reales de arte-terapia hospitalaria y de alianzas con la iniciativa internacional **Brushes with Cancer** (donde artistas profesionales se unen a pacientes oncológicos para traducir su experiencia en lienzos vivos):

### «El Viaje de Rosa — Unidos en la Sanación»
Una pintura profundamente conmovedora que plasma la travesía de **Rosa Henríquez**, sobreviviente de cáncer, junto a la artista **Morgen Chesonis González** en Miami. La obra no esquiva la tormenta, pero enfatiza cómo el sostén afectivo y la escucha atenta de la comunidad amortiguan el aislamiento y activan los circuitos neuroquímicos de la oxitocina, esenciales para reducir la carga alostática del estrés.

### «El Árbol de la Fuerza Interior»
Inspirada en la historia de **Claudia Lachance** (sobreviviente de linfoma). En este lienzo, raíces profundas y un columpio suspendido entre ramas simbolizan la paradoja de la vida oncológica: la fragilidad cotidiana sostenida por una red de amor familiar que protege el sistema neuroendocrino frente al desgaste crónico.

![El Árbol de la Fuerza Interior - Claudia Lachance](/img/blog/pizarra/05_arte_arbol_fuerza.jpg)

### «Mandala de la Armonía y Esperanza Celular»: Tu ancla de coherencia cardíaca
¿Alguna vez has sentido cómo el corazón se acelera antes de entrar a consulta médica? No te pedimos que "pienses positivo" —sabemos lo invalidante y agotador que puede ser ese mandato cuando el cuerpo duele—. Te proponemos algo puramente fisiológico:

En pantalla rotamos un mandala en geometría radial dorada sincronizado con una guía visual de respiración lenta. **Inhalas en 5 segundos, exhalas en 5 segundos.** Tres minutos de esta cadencia bastan para enviar una señal directa al nervio vago, reducir el secuestro del sistema simpático (lucha o huida) e inducir ondas alfa cerebrales.

![Mandala de la Armonía y Respiración Rítmica](/img/blog/pizarra/04_arte_mandala_armonia.jpg)

---

## 2. Suplementación y Terreno: Cero Ambigüedades, Grado Terapéutico Real

Uno de los mayores peligros para un paciente oncológico es la desinformación en suplementos: productos adulterados, dosis homeopáticas inútiles vendidas a precios astronómicos o etiquetas que ocultan sus principios activos.

Decidimos cortar eso de raíz. En la nueva pizarra, cada ficha de la sección **Suplementos y Evidencia** muestra la presentación fidedigna, el principio activo exacto y las certificaciones de pureza necesarias para que puedas pausar el video, tomar una captura de pantalla y llevarla a tu oncólogo tratante con números claros:

### Melatonina en Dosis Oncológica (USP Verified)
Mucho más allá de la regulación del sueño: en la pizarra abordamos su mecanismo como **barredor selectivo (scavenger) de radicales hidroxilo** directamente en las crestas mitocondriales, protegiendo el ADN sano y modulando el consumo aberrante de glucosa (Efecto Warburg). La ficha incluye la especificación de grado farmacéutico y estándares USP.

![Ficha Técnica: Melatonina en Alta Dosis con Frasco USP](/img/blog/pizarra/02_suplemento_melatonina.jpg)

### Hongos Medicinales (Reishi + Coriolus Versicolor / Turkey Tail)
Desglosamos la importancia crítica de extractos estandarizados en **beta-glucanos 1,3/1,6** (y no simple biomasa de micelio en grano). Explicamos cómo estos polisacáridos modulan los receptores Dectin-1 en las células dendríticas y estimulan la citotoxicidad de las células **Natural Killer (NK)**.

![Hongos Medicinales: Reishi y Coriolus con Beta-glucanos](/img/blog/pizarra/03_suplemento_hongos_reishi.jpg)

### Boswellia Serrata (Extracto AKBA estandarizado al 30%)
Detalle de la inhibición selectiva de la enzima 5-lipoxigenasa (5-LOX) para el control coadyuvante del edema peritumoral e inflamación tisular, protegiendo la mucosa gástrica en contraste con los antiinflamatorios tradicionales.

### Pectina Cítrica Modificada (MCP)
El rol comprobado de los polisacáridos de bajo peso molecular capaces de cruzar la barrera intestinal y unirse a la proteína **Galectina-3**, entorpeciendo la adherencia y motilidad celular anómala en el microambiente tumoral.

---

## 3. Noticias Médicas: Fisiología, Hábitos y Modulación Celular

El cuadrante de noticias científicas se renueva de forma continua, bebiendo de revisiones sistemáticas de MEDLINE/PubMed y centros de investigación clínica internacional:

- **Cronobiología Celular y Oscuridad Absoluta:** Explicamos los estudios que demuestran cómo el descanso en oscuridad completa (sin contaminación lumínica ni pantallas azules en la habitación) permite alcanzar el pico fisiológico nocturno de citotoxicidad inmunitaria.
- **Vitamina D3 en Rango Funcional (>60 ng/ml):** Su acción pleiotrópica sobre más de 200 genes de transcripción inmunológica, haciendo énfasis en la necesidad clínica de administrarla en sinergia con **Magnesio y Vitamina K2 (MK-7)** para evitar la calcificación vascular y guiar el calcio a los tejidos correctos.
- **Fotobiomodulación Mitocondrial:** El impacto de la luz roja (660 nm) e infrarroja cercana (850 nm) sobre el complejo IV (citocromo c oxidasa), favoreciendo la síntesis de ATP mitocondrial y aliviando la fatiga crónica.
- **Hipertermia Oncológica Profunda:** El uso del calor controlado como sensibilizador del microambiente tumoral frente a terapias convencionales.

![Noticia Científica: Vitamina D3 Funcional y Luz Solar](/img/blog/pizarra/06_noticia_vitamina_d3.jpg)
![Noticia Científica: Cronobiología, Descanso y Sistema Inmune](/img/blog/pizarra/07_noticia_cronobiologia.jpg)

---

## 4. Marquesinas que Transforman la Conversación Interior

El diálogo interno durante una enfermedad grave suele estar colonizado por el miedo. Las frases que corren en la base de la pantalla fueron revisadas minuciosamente para erradicar cualquier lenguaje condescendiente, pasivo o victimizante.

Buscamos anclajes de identidad y certezas que acompañen en tiempo real:

> *«No eres un diagnóstico: eres una historia, una familia y un proyecto de vida.»*  
> *«Celebrar los pequeños avances diarios fortalece tu sistema y tu bienestar interior.»*  
> *«Pedir ayuda y descansar cuando tu cuerpo lo necesita también es un acto de inmensa valentía.»*  
> *«El momento más importante para tu sistema nervioso siempre es aquí y AHORA.»*

![Reflexión y Meditación AHORA](/img/blog/pizarra/08_frase_inspiradora_meditacion.jpg)

---

## 🌿 ¿Cómo aprovechar la pizarra en tu día a día?

Nuestra invitación es muy sencilla y cercana:
1. **Ponla en tu televisor o tablet durante el día:** La música en frecuencias armónicas y el flujo visual generan un entorno que desactiva la alarma constante en el hogar.
2. **Usa el mandala de coherencia cardíaca:** Cuando sientas opresión en el pecho, incertidumbre o antes de tomarte la medicación, regálate tres minutos de respiración 5-5 frente a la pantalla.
3. **Lleva las fichas a tu médico:** Guarda este artículo o toma foto a las fichas en vivo. La medicina integrativa se construye en equipo con tus especialistas, apoyándote en literatura científica seria.
4. **Recuerda que nunca estás solo:** Detrás de esa pantalla hay una comunidad entera que comprende exactamente lo que sientes, caminando a tu lado cada hora del día y de la noche.

👉 **[Ver la Pizarra en Vivo en YouTube (Canal 24/7 El Podcast del Cáncer)](https://www.youtube.com/@podcastcancer)**`;

db.prepare(`
  INSERT INTO posts (id, slug, title, excerpt, body, category, status, image, download_url, download_title)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    slug=excluded.slug,
    title=excluded.title,
    excerpt=excluded.excerpt,
    body=excluded.body,
    category=excluded.category,
    status=excluded.status,
    image=excluded.image,
    download_url=excluded.download_url,
    download_title=excluded.download_title,
    updated_at=CURRENT_TIMESTAMP
`).run(post.id, post.slug, post.title, post.excerpt, body, post.category, post.status, post.image, post.download_url, post.download_title);

console.log('Post inserted/updated successfully in development.sqlite');
const check = db.prepare('SELECT id, slug, title, category, status, image FROM posts WHERE slug=?').get(post.slug);
console.log('Inserted record:', check);
