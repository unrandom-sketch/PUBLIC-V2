import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { api, fileUrl, send } from './lib/api';
import { ArrowRight, ArrowUpRight, Menu, X, Mail, ChevronRight, LoaderCircle, CheckCircle2, Instagram, Youtube, Facebook, Linkedin, Twitch, Music2, AtSign, Camera, MessageCircle, Pin, Github, Dribbble, Globe2, MoveUpRight } from 'lucide-react';

type Item = Record<string, any> & { id: string };
type Page = 'home' | 'services' | 'portfolio' | 'collaborateurs' | 'evenements' | 'contact' | 'audiovisuel' | 'graphisme' | 'evenementiel' | 'marketing' | 'creation' | 'streaming';
type FormKind = 'contact' | 'quote' | 'application' | 'event-suggestion';
const routes: Record<string, Page> = { '/':'home', '/services':'services', '/portfolio':'portfolio', '/collaborateurs':'collaborateurs', '/evenements':'evenements', '/contact':'contact', '/audiovisuel':'audiovisuel', '/graphisme':'graphisme', '/evenementiel':'evenementiel', '/marketing':'marketing', '/creation':'creation', '/streaming':'streaming' };
const nav: [Page,string][] = [['services','Services'],['portfolio','Portfolio'],['collaborateurs','Collaborateurs'],['evenements','Événements'],['contact','Contact']];
const seoDescriptions: Record<Page,string> = {
  home:'Studio de production indépendant : audiovisuel, design graphique, événementiel et création de contenu. Un interlocuteur pour concevoir et produire vos projets.',
  services:'Découvrez les expertises Un Random : production audiovisuelle, identité visuelle, graphisme, événementiel, marketing, streaming et création de contenu.',
  portfolio:'Découvrez une sélection de projets, de productions audiovisuelles, de créations graphiques et de collaborations signées Un Random.',
  collaborateurs:'Découvrez le réseau Un Random : créateurs, photographes, vidéastes, designers, techniciens et partenaires de production.',
  evenements:'Retrouvez les événements couverts ou annoncés par Un Random et proposez une prochaine date au réseau.',
  contact:'Présentez votre projet à Un Random : demande de devis, contact professionnel, candidature ou suggestion événementielle.',
  audiovisuel:'Production audiovisuelle pour marques, entreprises et événements : captation, réalisation, photographie, montage et post-production.',
  graphisme:'Graphisme et identité visuelle : direction artistique, branding, supports digitaux et print, motion design et contenus de marque.',
  evenementiel:'Production événementielle : préparation, coordination, couverture photo et vidéo, activation et contenus après événement.',
  marketing:'Marketing et communication : stratégie de contenu, réseaux sociaux, campagnes créatives et accompagnement de visibilité.',
  creation:'Création de contenu pour marques et créateurs : formats courts, UGC, photographie, vidéo et déclinaisons pour les plateformes.',
  streaming:'Streaming et live : réalisation multicaméra, captation, diffusion en direct, régie et contenus de replay.'
};

const serviceLandingPages: Partial<Record<Page,{intro:string;points:{title:string;text:string}[];cta:string}>> = {
  audiovisuel:{intro:'De la préparation à la post-production, nous construisons des formats vidéo et photo adaptés à votre message, votre public et vos contraintes.',cta:'Présentez votre production audiovisuelle',points:[
    {title:'Captation & photographie',text:'Reportage, portraits, événements, contenus de marque et prises de vues conçues pour vos supports.'},
    {title:'Réalisation & tournage',text:'Préparation, écriture, repérage, tournage et coordination des intervenants pour produire un contenu cohérent.'},
    {title:'Montage & post-production',text:'Montage, habillage, sous-titres, déclinaisons verticales et exports adaptés aux plateformes.'}
  ]},
  graphisme:{intro:'Une identité visuelle doit être reconnaissable, cohérente et utilisable. Nous concevons des systèmes graphiques qui vivent sur vos supports.',cta:'Présentez votre besoin graphique',points:[
    {title:'Identité & branding',text:'Positionnement visuel, logo, typographie, couleurs et règles d’usage pour une marque lisible.'},
    {title:'Supports print & digitaux',text:'Affiches, dossiers, présentations, supports commerciaux et visuels de campagne.'},
    {title:'Direction artistique & motion',text:'Univers de campagne, composition, illustration et animations graphiques.'}
  ]},
  evenementiel:{intro:'Un événement demande une préparation claire et une exécution maîtrisée. Nous réunissons les compétences utiles autour de votre production.',cta:'Parlez-nous de votre événement',points:[
    {title:'Préparation & coordination',text:'Cadrage du besoin, planning, repérage et coordination des prestataires selon le périmètre retenu.'},
    {title:'Couverture photo & vidéo',text:'Reportage, interviews, aftermovie et contenus courts pour prolonger la visibilité de l’événement.'},
    {title:'Activation & contenus',text:'Dispositifs de contenu, présence créative, captation et déclinaisons pour vos canaux.'}
  ]},
  marketing:{intro:'La communication relie votre stratégie à des contenus concrets. Nous travaillons les messages, les formats et leur diffusion.',cta:'Construisons votre communication',points:[
    {title:'Stratégie éditoriale',text:'Clarification des objectifs, des audiences, des messages et des formats prioritaires.'},
    {title:'Réseaux sociaux',text:'Calendrier de publication, création des contenus, déclinaisons et cohérence visuelle.'},
    {title:'Campagnes & influence',text:'Concepts créatifs, collaborations avec des talents et contenus conçus pour soutenir vos campagnes.'}
  ]},
  creation:{intro:'Des contenus pensés pour le format, la plateforme et la personne qui les regarde. Du brief à la livraison des déclinaisons.',cta:'Définissons vos contenus',points:[
    {title:'Formats courts',text:'Reels, TikTok, Shorts, teasers et extraits adaptés aux usages mobiles.'},
    {title:'Production avec créateurs',text:'Briefs, préparation, tournage, coordination et livrables adaptés à la voix du créateur et de la marque.'},
    {title:'UGC & photographie',text:'Contenus incarnés, démonstrations, photos produits et assets conçus pour vos supports.'}
  ]},
  streaming:{intro:'Une diffusion en direct repose sur une chaîne technique fiable et une réalisation lisible. Le dispositif est dimensionné selon votre format.',cta:'Préparons votre diffusion en direct',points:[
    {title:'Réalisation multicaméra',text:'Choix des angles, conduite, transitions et coordination de la réalisation.'},
    {title:'Captation & régie',text:'Image, son, retours, encodage et supervision technique du flux.'},
    {title:'Diffusion & replay',text:'Diffusion sur les plateformes retenues, suivi du direct et préparation des contenus de replay.'}
  ]}
};
const serviceRoutes: [Page,string,string][] = [
  ['audiovisuel','Production audiovisuelle','Captation, réalisation, photo et post-production.'],
  ['graphisme','Graphisme & design','Identité, direction artistique et supports visuels.'],
  ['evenementiel','Événementiel','Préparation, coordination et couverture.'],
  ['marketing','Marketing & communication','Stratégie éditoriale, réseaux et campagnes.'],
  ['creation','Création de contenu','Formats courts, UGC et production créateur.'],
  ['streaming','Streaming & live','Réalisation multicaméra et diffusion en direct.']
];
const human = (v: string) => v?.replace(/_/g,' ').replace(/^./, x => x.toUpperCase()) || 'Autre';
const date = (v: string) => { if (!v) return 'Date à confirmer'; const d = new Date(v); return Number.isNaN(d.getTime()) ? 'Date à confirmer' : new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'long',year:'numeric'}).format(d); };
const safeHref = (v: string) => { try { const u = new URL(v); return ['http:','https:'].includes(u.protocol) ? u.toString() : ''; } catch { return ''; } };
const image = (key?: string) => key ? fileUrl(key) : '';
const collaboratorName = (c: Item) => c.display_name || c.name || c.title || 'Collaborateur';

const collaboratorTaxonomy: Record<string,{group:string;label:string}> = {
  content_creation:{group:'Création de contenu',label:'Création de contenu'},
  audiovisual_production:{group:'Audiovisuel et production',label:'Audiovisuel et production'},
  graphic_design:{group:'Graphisme et design',label:'Graphisme et design'},
  fashion_beauty:{group:'Mode, beauté et mannequinat',label:'Mode, beauté et mannequinat'},
  arts_entertainment:{group:'Arts et divertissement',label:'Arts et divertissement'},
  marketing_communication:{group:'Marketing et communication',label:'Marketing et communication'},
  entrepreneurship_management:{group:'Entrepreneuriat et direction',label:'Entrepreneuriat et direction'},
  food_hospitality:{group:'Restauration et gastronomie',label:'Restauration et gastronomie'},
  events:{group:'Événementiel',label:'Événementiel'},
  services:{group:'Prestataires et services',label:'Prestataires et services'},
  sports_wellness:{group:'Sport et bien-être',label:'Sport et bien-être'},
  media_journalism:{group:'Médias et journalisme',label:'Médias et journalisme'},
  creator:{group:'Création de contenu',label:'Créateur de contenu'}, influencer:{group:'Création de contenu',label:'Influenceur'}, streamer:{group:'Création de contenu',label:'Streamer'}, youtuber:{group:'Création de contenu',label:'YouTubeur'}, tiktoker:{group:'Création de contenu',label:'TikTokeur'}, instagrammer:{group:'Création de contenu',label:'Instagrammeur'}, ugc_creator:{group:'Création de contenu',label:'Créateur UGC'}, podcaster:{group:'Création de contenu',label:'Podcasteur'}, blogger:{group:'Création de contenu',label:'Blogueur'}, vlogger:{group:'Création de contenu',label:'Vlogueur'}, reviewer:{group:'Création de contenu',label:'Critique / Testeur'}, online_educator:{group:'Création de contenu',label:'Éducateur en ligne'}, online_trainer:{group:'Création de contenu',label:'Formateur en ligne'},
  photographer:{group:'Audiovisuel et production',label:'Photographe'}, videographer:{group:'Audiovisuel et production',label:'Vidéaste'}, camera_operator:{group:'Audiovisuel et production',label:'Cadreur'}, director:{group:'Audiovisuel et production',label:'Réalisateur'}, video_editor:{group:'Audiovisuel et production',label:'Monteur vidéo'}, editor:{group:'Audiovisuel et production',label:'Éditeur vidéo'}, motion_designer:{group:'Audiovisuel et production',label:'Motion Designer'}, cinematographer:{group:'Audiovisuel et production',label:'Directeur de la photographie'}, sound_engineer:{group:'Audiovisuel et production',label:'Ingénieur du son'}, audiovisual_technician:{group:'Audiovisuel et production',label:'Technicien audiovisuel'}, technician:{group:'Audiovisuel et production',label:'Technicien audiovisuel'}, drone_pilot:{group:'Audiovisuel et production',label:'Télépilote de drone'}, audiovisual_producer:{group:'Audiovisuel et production',label:'Producteur audiovisuel'}, producer:{group:'Audiovisuel et production',label:'Producteur'}, stage_manager:{group:'Audiovisuel et production',label:'Régisseur'},
  designer:{group:'Graphisme et design',label:'Designer graphique'}, graphic_designer:{group:'Graphisme et design',label:'Graphiste'}, art_director:{group:'Graphisme et design',label:'Directeur artistique'}, webdesigner:{group:'Graphisme et design',label:'Webdesigner'}, ui_designer:{group:'Graphisme et design',label:'UI Designer'}, ux_designer:{group:'Graphisme et design',label:'UX Designer'}, illustrator:{group:'Graphisme et design',label:'Illustrateur'}, infographist:{group:'Graphisme et design',label:'Infographiste'}, animator_2d_3d:{group:'Graphisme et design',label:'Animateur 2D/3D'}, '3d_artist':{group:'Graphisme et design',label:'Artiste 3D'}, product_designer:{group:'Graphisme et design',label:'Designer produit'}, textile_designer:{group:'Graphisme et design',label:'Designer textile'}, layout_artist:{group:'Graphisme et design',label:'Maquettiste'}, typographer:{group:'Graphisme et design',label:'Typographe'},
  model:{group:'Mode, beauté et mannequinat',label:'Modèle / Mannequin'}, mannequin:{group:'Mode, beauté et mannequinat',label:'Mannequin'}, photo_model:{group:'Mode, beauté et mannequinat',label:'Modèle photo'}, commercial_model:{group:'Mode, beauté et mannequinat',label:'Modèle commercial'}, cosplayer:{group:'Mode, beauté et mannequinat',label:'Cosplayer'}, makeup_artist:{group:'Mode, beauté et mannequinat',label:'Maquilleur'}, hairdresser:{group:'Mode, beauté et mannequinat',label:'Coiffeur'}, stylist:{group:'Mode, beauté et mannequinat',label:'Styliste'}, costume_designer:{group:'Mode, beauté et mannequinat',label:'Costumier'}, personal_shopper:{group:'Mode, beauté et mannequinat',label:'Personal Shopper'}, fashion_designer:{group:'Mode, beauté et mannequinat',label:'Créateur de mode'}, jewelry_designer:{group:'Mode, beauté et mannequinat',label:'Créateur de bijoux'},
  actor:{group:'Arts et divertissement',label:'Acteur'}, comedian:{group:'Arts et divertissement',label:'Comédien'}, singer:{group:'Arts et divertissement',label:'Chanteur'}, musician:{group:'Arts et divertissement',label:'Musicien'}, dj:{group:'Arts et divertissement',label:'DJ'}, dancer:{group:'Arts et divertissement',label:'Danseur'}, humorist:{group:'Arts et divertissement',label:'Humoriste'}, performer:{group:'Arts et divertissement',label:'Artiste de scène'}, voice_actor:{group:'Arts et divertissement',label:'Doubleur'}, voice_over:{group:'Arts et divertissement',label:'Voix off'}, host:{group:'Arts et divertissement',label:'Animateur / Présentateur'}, magician:{group:'Arts et divertissement',label:'Magicien'}, artist:{group:'Arts et divertissement',label:'Artiste'},
  community_manager:{group:'Marketing et communication',label:'Community Manager'}, social_media_manager:{group:'Marketing et communication',label:'Social Media Manager'}, marketing_consultant:{group:'Marketing et communication',label:'Consultant marketing'}, communications_manager:{group:'Marketing et communication',label:'Responsable communication'}, communications_officer:{group:'Marketing et communication',label:'Chargé de communication'}, seo_consultant:{group:'Marketing et communication',label:'Consultant SEO'}, traffic_manager:{group:'Marketing et communication',label:'Traffic Manager'}, copywriter:{group:'Marketing et communication',label:'Copywriter'}, web_writer:{group:'Marketing et communication',label:'Rédacteur web'}, press_officer:{group:'Marketing et communication',label:'Attaché de presse'}, influencer_marketing_manager:{group:'Marketing et communication',label:'Influence Marketing Manager'}, digital_strategy_consultant:{group:'Marketing et communication',label:'Consultant en stratégie digitale'},
  manager:{group:'Entrepreneuriat et direction',label:'Manager'}, entrepreneur:{group:'Entrepreneuriat et direction',label:'Entrepreneur'}, startup_founder:{group:'Entrepreneuriat et direction',label:'Fondateur de startup'}, business_owner:{group:'Entrepreneuriat et direction',label:'Dirigeant d’entreprise'}, brand_owner:{group:'Entrepreneuriat et direction',label:'Propriétaire de marque'}, brand_manager:{group:'Entrepreneuriat et direction',label:'Directeur de marque'}, restaurant_owner:{group:'Restauration et gastronomie',label:'Propriétaire de restaurant'}, shop_owner:{group:'Entrepreneuriat et direction',label:'Propriétaire de commerce'}, establishment_owner:{group:'Entrepreneuriat et direction',label:'Propriétaire d’établissement'}, independent_producer:{group:'Entrepreneuriat et direction',label:'Producteur indépendant'}, production_director:{group:'Entrepreneuriat et direction',label:'Directeur de production'}, artist_manager:{group:'Entrepreneuriat et direction',label:'Agent / Manager artistique'}, talent_manager:{group:'Entrepreneuriat et direction',label:'Manager de talents'}, influencer_manager:{group:'Entrepreneuriat et direction',label:'Manager d’influenceurs'}, independent_consultant:{group:'Entrepreneuriat et direction',label:'Consultant indépendant'}, investor:{group:'Entrepreneuriat et direction',label:'Investisseur'},
  restaurateur:{group:'Restauration et gastronomie',label:'Restaurateur'}, chef:{group:'Restauration et gastronomie',label:'Chef cuisinier'}, cook:{group:'Restauration et gastronomie',label:'Cuisinier'}, pastry_chef:{group:'Restauration et gastronomie',label:'Pâtissier'}, baker:{group:'Restauration et gastronomie',label:'Boulanger'}, caterer:{group:'Restauration et gastronomie',label:'Traiteur'}, barista:{group:'Restauration et gastronomie',label:'Barista'}, bartender:{group:'Restauration et gastronomie',label:'Barman'}, sommelier:{group:'Restauration et gastronomie',label:'Sommelier'}, food_critic:{group:'Restauration et gastronomie',label:'Critique gastronomique'}, food_creator:{group:'Restauration et gastronomie',label:'Créateur de contenu culinaire'},
  event_organizer:{group:'Événementiel',label:'Organisateur d’événements'}, event_producer:{group:'Événementiel',label:'Producteur événementiel'}, trade_show_organizer:{group:'Événementiel',label:'Organisateur de salons'}, concert_organizer:{group:'Événementiel',label:'Organisateur de concerts'}, wedding_planner:{group:'Événementiel',label:'Wedding Planner'}, event_decorator:{group:'Événementiel',label:'Décorateur événementiel'}, event_host:{group:'Événementiel',label:'Hôte / Hôtesse'}, master_of_ceremonies:{group:'Événementiel',label:'Maître de cérémonie'}, event_host_animator:{group:'Événementiel',label:'Animateur événementiel'}, event_technician:{group:'Événementiel',label:'Technicien événementiel'},
  athlete:{group:'Sport et bien-être',label:'Athlète'},
  sports_coach:{group:'Sport et bien-être',label:'Coach sportif'},
  fitness_trainer:{group:'Sport et bien-être',label:'Coach fitness'},
  personal_trainer:{group:'Sport et bien-être',label:'Coach personnel'},
  sports_instructor:{group:'Sport et bien-être',label:'Éducateur sportif'},
  yoga_teacher:{group:'Sport et bien-être',label:'Professeur de yoga'},
  sports_club:{group:'Sport et bien-être',label:'Club sportif'},
  sports_organizer:{group:'Sport et bien-être',label:'Organisateur sportif'},
  journalist:{group:'Médias et journalisme',label:'Journaliste'},
  reporter:{group:'Médias et journalisme',label:'Reporter'},
  editor_in_chief:{group:'Médias et journalisme',label:'Rédacteur en chef'},
  media_publisher:{group:'Médias et journalisme',label:'Éditeur / Média'},
  radio_host:{group:'Médias et journalisme',label:'Animateur radio'},
  tv_host:{group:'Médias et journalisme',label:'Présentateur TV'},
  critic:{group:'Médias et journalisme',label:'Critique'},
  press_agency:{group:'Médias et journalisme',label:'Agence de presse'},
  provider:{group:'Prestataires et services',label:'Prestataire'}, rental:{group:'Prestataires et services',label:'Location de matériel'}, developer:{group:'Prestataires et services',label:'Développeur'}, web_developer:{group:'Prestataires et services',label:'Développeur web'}, software_developer:{group:'Prestataires et services',label:'Développeur logiciel'}, it_consultant:{group:'Prestataires et services',label:'Consultant informatique'}, administrative_assistant:{group:'Prestataires et services',label:'Assistant administratif'}, accountant:{group:'Prestataires et services',label:'Comptable'}, lawyer:{group:'Prestataires et services',label:'Juriste'}, translator:{group:'Prestataires et services',label:'Traducteur'}, interpreter:{group:'Prestataires et services',label:'Interprète'}, trainer:{group:'Prestataires et services',label:'Formateur'}, coach:{group:'Prestataires et services',label:'Coach'}, consultant:{group:'Prestataires et services',label:'Consultant'}, artisan:{group:'Prestataires et services',label:'Artisan'}, driver:{group:'Prestataires et services',label:'Chauffeur'}, logistics_provider:{group:'Prestataires et services',label:'Prestataire logistique'}, other:{group:'Autres profils',label:'Autre profil'}
};
const collaboratorGroupKeys = new Set(["content_creation","audiovisual_production","graphic_design","fashion_beauty","arts_entertainment","marketing_communication","entrepreneurship_management","food_hospitality","events","services","sports_wellness","media_journalism"]);
const collaboratorTags = (c:Item): string[] => {
  const raw = Array.isArray(c.specialties) ? c.specialties : (()=>{try{return JSON.parse(c.specialties_json||'[]')}catch{return []}})();
  return Array.from(new Set([c.category,...(Array.isArray(raw)?raw:[])].filter((v):v is string=>typeof v==='string'&&Boolean(v.trim())).map(v=>v.trim().toLowerCase().replace(/[ -]+/g,'_'))));
};
const taxonomyEntry = (tag:string) => collaboratorTaxonomy[tag] || {group:'Autres profils',label:tag.replace(/_/g,' ').replace(/^./,v=>v.toUpperCase())};
const collaboratorTaxonomyEntries = (c:Item) => collaboratorTags(c).map(tag=>({tag,...taxonomyEntry(tag)}));

const projectCollaboratorIds = (p: Item): string[] => {
  const raw = p.collaborator_ids ?? p.collaborators ?? p.collaborator_id ?? p.collaboratorId;
  if (Array.isArray(raw)) return raw.map((v: any) => typeof v === 'string' ? v : v?.id).filter(Boolean);
  if (typeof raw === 'string') { try { const parsed = JSON.parse(raw); return Array.isArray(parsed) ? parsed.map((v:any) => typeof v === 'string' ? v : v?.id).filter(Boolean) : [raw]; } catch { return [raw]; } }
  return raw ? [String(raw)] : [];
};
function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)'));
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { nodes.forEach(n => n.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { (entry.target as HTMLElement).classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
    nodes.forEach(n => observer.observe(n));
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
function Magnetic({ children, className = '', onClick, type = 'button' }: { children: React.ReactNode; className?: string; onClick?: () => void; type?: 'button'|'submit' }) {
  const ref = useRef<HTMLButtonElement>(null);
  const move = (e: MouseEvent<HTMLButtonElement>) => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 800) return; const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX-r.left-r.width/2)*0.10; const y = (e.clientY-r.top-r.height/2)*0.10; e.currentTarget.style.setProperty('--mx', x+'px'); e.currentTarget.style.setProperty('--my', y+'px'); };
  const reset = () => { if(ref.current) { ref.current.style.setProperty('--mx','0px'); ref.current.style.setProperty('--my','0px'); } };
  return <button ref={ref} type={type} className={'magnetic '+className} onMouseMove={move} onMouseLeave={reset} onClick={onClick}>{children}</button>;
}
function SectionHead({ number, title, text }: { number:string; title:string; text:string }) {
  return <div className="section-head" data-reveal><small>{number} / UN RANDOM</small><div><h2>{title}</h2><p>{text}</p></div></div>;
}
function SocialIcon({ platform }: { platform:string }) {
  const p = platform.toLowerCase().replace(/[^a-z0-9]/g,'');
  if (p.includes('instagram')) return <Instagram size={17}/>;
  if (p.includes('youtube')) return <Youtube size={17}/>;
  if (p.includes('facebook')) return <Facebook size={17}/>;
  if (p.includes('linkedin')) return <Linkedin size={17}/>;
  if (p.includes('twitch')) return <Twitch size={17}/>;
  if (p.includes('tiktok')) return <Music2 size={17}/>;
  if (p.includes('threads')) return <AtSign size={17}/>;
  if (p.includes('snapchat')) return <Camera size={17}/>;
  if (p.includes('discord')) return <MessageCircle size={17}/>;
  if (p.includes('pinterest')) return <Pin size={17}/>;
  if (p.includes('github')) return <Github size={17}/>;
  if (p.includes('behance') || p.includes('dribbble')) return <Dribbble size={17}/>;
  return <Globe2 size={17}/>;
}
function App() {
  const [page,setPage] = useState<Page>(routes[location.pathname] || 'home');
  const [menu,setMenu] = useState(false);
  const [data,setData] = useState<Record<string,Item[]>>({});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [toast,setToast] = useState('');
  const [formKind,setFormKind] = useState<FormKind>('contact');
  const [busy,setBusy] = useState(false);
  const [selectedCollaborator,setSelectedCollaborator] = useState<Item|null>(null);
  const [portfolioFilter,setPortfolioFilter] = useState('Tous');
  const [collaboratorCategoryFilter,setCollaboratorCategoryFilter] = useState('');
  const [collaboratorSubcategoryFilter,setCollaboratorSubcategoryFilter] = useState('');
  const [collaboratorSort,setCollaboratorSort] = useState('name');
  const [collaboratorSortDirection,setCollaboratorSortDirection] = useState<'asc'|'desc'>('asc');
  const emptyForm = {name:'',full_name:'',email:'',phone:'',message:'',title:'',category:'',details:'',event_title:'',city:'',proposed_date:'',external_url:'',service:'',budget:'',deadline:''};
  const [form,setForm] = useState(()=>{
    try {
      const saved = JSON.parse(sessionStorage.getItem('unrandom-public-form') || 'null');
      return saved && typeof saved === 'object' ? {...emptyForm,...saved} : {...emptyForm};
    } catch { return {...emptyForm}; }
  });
  useEffect(()=>{ try { sessionStorage.setItem('unrandom-public-form',JSON.stringify(form)); } catch {} },[form]);
  const navigate = (p:Page) => { const path=p==='home'?'/':'/'+p; history.pushState({},'',path); setPage(p); setMenu(false); setSelectedCollaborator(null); window.scrollTo({top:0,behavior:'smooth'}); };
  useEffect(() => { const pop=()=>{setPage(routes[location.pathname]||'home');setSelectedCollaborator(null);setMenu(false)}; window.addEventListener('popstate',pop); return()=>window.removeEventListener('popstate',pop); },[]);
  useEffect(() => { let alive=true; const keys=['collaborators','events','portfolio','services']; Promise.all([api('/health').then(()=>true).catch(()=>false),...keys.map(async k=>{try{const r:any=await api('/public/'+k+'?limit=100');return [k,Array.isArray(r.items)?r.items:[],null] as const}catch(e){return [k,[],(e as Error).message] as const}})]).then(([healthy,...rows]:any[])=>{if(!alive)return;setData(Object.fromEntries(rows.map((row:any)=>[row[0],row[1]])));setLoading(false);const failures=rows.filter((row:any)=>row[2]);setError(!healthy?'Connexion à l’API indisponible. Réessayez dans quelques instants.':failures.length?'Certains contenus ne peuvent pas être chargés depuis l’API.':'')});return()=>{alive=false}; },[]);
  useEffect(() => {
    const title = page==='home' ? 'Un Random | Studio de production créative' : titleFor(page)+' | Un Random';
    const description = seoDescriptions[page];
    document.title = title;
    const setMeta = (key:string,value:string,property=false) => {
      const selector = property ? `meta[property="${key}"]` : `meta[name="${key}"]`;
      let element = document.querySelector<HTMLMetaElement>(selector);
      if (!element) { element = document.createElement('meta'); element.setAttribute(property?'property':'name',key); document.head.appendChild(element); }
      element.content = value;
    };
    setMeta('description',description);
    setMeta('og:type','website',true);
    setMeta('og:site_name','Un Random',true);
    setMeta('og:title',title,true);
    setMeta('og:description',description,true);
    const socialImage = (String(import.meta.env.VITE_SITE_URL||'').replace(/\/$/,'') || location.origin) + '/og-cover.svg';
    setMeta('og:image',socialImage,true);
    setMeta('twitter:card','summary_large_image');
    setMeta('twitter:title',title);
    setMeta('twitter:description',description);
    setMeta('twitter:image',socialImage);
    setMeta('robots',import.meta.env.VITE_NOINDEX==='true'?'noindex,nofollow':'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
    const base = String(import.meta.env.VITE_SITE_URL||'').replace(/\/$/,'');
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (base) {
      if (!canonical) { canonical=document.createElement('link'); canonical.rel='canonical'; document.head.appendChild(canonical); }
      canonical.href = base + (location.pathname==='/'?'':location.pathname);
      setMeta('og:url',canonical.href,true);
    } else if (canonical) canonical.remove();
    const structured = {'@context':'https://schema.org','@type':'WebSite','name':'Un Random','description':description,'inLanguage':'fr-FR',...(base?{url:base}:{})};
    let jsonLd = document.getElementById('unrandom-jsonld') as HTMLScriptElement|null;
    if (!jsonLd) { jsonLd=document.createElement('script'); jsonLd.id='unrandom-jsonld'; jsonLd.type='application/ld+json'; document.head.appendChild(jsonLd); }
    jsonLd.textContent = JSON.stringify(structured);
  },[page]);
  useReveal([page,loading,data,selectedCollaborator,portfolioFilter,collaboratorCategoryFilter,collaboratorSubcategoryFilter]);
  const featured = useMemo(()=>data.portfolio?.slice(0,3)||[],[data.portfolio]);
  const categories = useMemo(()=>['Tous',...Array.from(new Set((data.portfolio||[]).map(x=>human(x.category||'Projet'))))],[data.portfolio]);
  const filteredPortfolio = useMemo(()=>portfolioFilter==='Tous'?(data.portfolio||[]):(data.portfolio||[]).filter(x=>human(x.category||'Projet')===portfolioFilter),[data.portfolio,portfolioFilter]);
  const collaboratorCategoryOptions = useMemo(()=>Array.from(new Set((data.collaborators||[]).flatMap(c=>collaboratorTaxonomyEntries(c).map(x=>x.group)))).sort((a,b)=>a.localeCompare(b,'fr')),[data.collaborators]);
  const collaboratorSubcategoryOptions = useMemo(()=>Array.from(new Map((data.collaborators||[]).flatMap(c=>collaboratorTaxonomyEntries(c).filter(x=>!collaboratorGroupKeys.has(x.tag)&&(!collaboratorCategoryFilter||x.group===collaboratorCategoryFilter)).map(x=>[x.tag,x.label] as const))).entries()).sort((a,b)=>a[1].localeCompare(b[1],'fr')),[data.collaborators,collaboratorCategoryFilter]);
  const filteredCollaborators = useMemo(()=>{
    const rows=(data.collaborators||[]).filter(c=>{const tags=collaboratorTaxonomyEntries(c);return (!collaboratorCategoryFilter||tags.some(x=>x.group===collaboratorCategoryFilter))&&(!collaboratorSubcategoryFilter||tags.some(x=>x.tag===collaboratorSubcategoryFilter));});
    const metric=(c:Item,key:string):number|null=>{const raw=key==='followers'?c.social_audience?.total_followers:c.satisfied_clients;const n=Number(raw);return raw===null||raw===undefined||raw===''||!Number.isFinite(n)?null:n;};
    return [...rows].sort((a,b)=>{
      let result=0;
      if(collaboratorSort==='name') result=collaboratorName(a).localeCompare(collaboratorName(b),'fr',{sensitivity:'base'});
      else {const av=metric(a,collaboratorSort),bv=metric(b,collaboratorSort);if(av===null&&bv!==null)return 1;if(bv===null&&av!==null)return -1;result=(av??0)-(bv??0);}
      return collaboratorSortDirection==='asc'?result:-result;
    });
  },[data.collaborators,collaboratorCategoryFilter,collaboratorSubcategoryFilter,collaboratorSort,collaboratorSortDirection]);

  const collaboratorProjects = useMemo(()=>selectedCollaborator?(data.portfolio||[]).filter(p=>projectCollaboratorIds(p).includes(selectedCollaborator.id) || p.collaborator_name===collaboratorName(selectedCollaborator)):[],[selectedCollaborator,data.portfolio]);
  const submit = async(e:FormEvent) => { e.preventDefault(); setBusy(true);setToast('');try{const path=formKind==='contact'?'/public/contact':formKind==='quote'?'/public/quotes':formKind==='application'?'/public/applications':'/public/event-suggestions';const payload=formKind==='application'?{full_name:form.full_name,email:form.email,category:form.category,message:form.message,details:form.details}:formKind==='event-suggestion'?{event_title:form.event_title,city:form.city,proposed_date:form.proposed_date,external_url:form.external_url,email:form.email,message:form.message}:formKind==='quote'?{name:form.name,email:form.email,phone:form.phone,title:form.title||'Demande de devis',message:form.message,details:[form.service&&'Prestation : '+form.service,form.budget&&'Budget : '+form.budget,form.deadline&&'Échéance : '+form.deadline,form.details].filter(Boolean).join('\n')}: {name:form.name,email:form.email,phone:form.phone,message:form.message};const r:any=await api(path,send(payload));setToast(formKind==='quote'&&r.reference?'Demande envoyée. Référence '+r.reference:'Votre demande a bien été envoyée.');setForm({name:'',full_name:'',email:'',phone:'',message:'',title:'',category:'',details:'',event_title:'',city:'',proposed_date:'',external_url:''});}catch(e){setToast((e as Error).message)}finally{setBusy(false)} };
  const driveEmbed = (value:string) => {
    const url = safeHref(value); if (!url) return '';
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase();
      if (host === 'drive.google.com' || host === 'docs.google.com') {
        const parts = parsed.pathname.split('/').filter(Boolean);
        let id = '';
        const fileIndex = parts.indexOf('file');
        const dIndex = parts.indexOf('d');
        if (fileIndex >= 0 && parts[fileIndex + 1] === 'd') id = parts[fileIndex + 2] || '';
        else if (dIndex >= 0) id = parts[dIndex + 1] || '';
        if (!id) id = parsed.searchParams.get('id') || '';
        return id ? 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview' : '';
      }
    } catch {}
    return '';
  };
  const card = (x:Item,kind:string,index=0) => {
    const url = safeHref(x.external_url || '');
    const embed = kind === 'Projet' && url ? driveEmbed(url) : '';
    const youtube = kind === 'Projet' && url ? (()=>{try{const u=new URL(url);if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){const id=u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop();return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):''}if(u.hostname==='youtu.be'){const id=u.pathname.split('/').filter(Boolean)[0];return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):''}}catch{}return ''})() : '';
    const vimeo = kind === 'Projet' && url ? (()=>{try{const u=new URL(url);if(u.hostname==='vimeo.com'||u.hostname==='www.vimeo.com'){const id=u.pathname.split('/').filter(Boolean)[0];return /^\\d+$/.test(id||'')?'https://player.vimeo.com/video/'+id:''}}catch{}return ''})() : '';
    const iframe = embed || youtube || vimeo;
    return <article className="content-card reveal-card" data-reveal style={{'--delay':Math.min(index%6,5)*70+'ms'} as React.CSSProperties} key={x.id}>
      <div className={'card-media'+(iframe?' card-media-video':'')}>{iframe ? <iframe src={iframe} title={x.title||'Vidéo du portfolio Un Random'} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : (x.image_key||x.avatar_key)&&<img src={image(x.image_key||x.avatar_key)} alt={x.image_alt||x.title||x.display_name||kind} loading="lazy" onLoad={e=>{if(kind==='Projet'){const img=e.currentTarget;const ratio=img.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:1.6;img.parentElement?.style.setProperty('aspect-ratio',String(ratio));}}}/>}<span className="media-index">{String(index+1).padStart(2,'0')}</span>{url&&!iframe&&<span className="media-arrow"><ArrowUpRight size={18}/></span>}</div>
      <div className="card-copy"><small>{human(x.category||x.city||kind)}</small><h3>{x.title||x.display_name}</h3><p>{x.description||x.bio||x.location||''}</p>{x.starts_at&&<span className="card-meta">{date(x.starts_at)}</span>}{url&&!iframe&&<a className="card-link" href={url} target="_blank" rel="noreferrer">Découvrir <ArrowUpRight size={14}/></a>}{x.social_accounts?.length>0&&<div className="social-links">{x.social_accounts.map((a:any)=><a key={a.id||a.url} href={safeHref(a.url)||undefined} target="_blank" rel="noreferrer" aria-label={human(a.platform)}><SocialIcon platform={a.platform}/><span>{human(a.platform)}</span></a>)}</div>}</div>
    </article>;
  };
  const collaboratorCard = (x:Item,index:number) => <button className="collaborator-card reveal-card" data-reveal style={{'--delay':Math.min(index%6,5)*65+'ms'} as React.CSSProperties} key={x.id} onClick={()=>setSelectedCollaborator(x)} aria-label={'Voir le profil de '+collaboratorName(x)}>
    <div className="collab-image">{(x.avatar_key||x.image_key)&&<img src={image(x.avatar_key||x.image_key)} alt={collaboratorName(x)} loading="lazy"/>}<span className="collab-number">PROFILE / {String(index+1).padStart(2,'0')}</span><span className="collab-open"><MoveUpRight size={20}/></span></div>
    <div className="collab-info"><div><small>{collaboratorTaxonomyEntries(x).map(t=>t.label).slice(0,2).join(' · ')||human(x.category||'Réseau')}</small><h3>{collaboratorName(x)}</h3></div><ArrowUpRight size={17}/></div>
    <p>{x.bio||x.description||'Profil du réseau Un Random.'}</p>
  </button>;
  const title:Record<Page,string>={home:'Produire mieux. Créer ensemble.',services:'Nos expertises',portfolio:'Projets sélectionnés',collaborateurs:'Un réseau, plusieurs savoir-faire.',evenements:'Sur le terrain',contact:'Parlons de votre projet.',audiovisuel:'Production audiovisuelle',graphisme:'Graphisme & design',evenementiel:'Production événementielle',marketing:'Marketing & communication',creation:'Création de contenu',streaming:'Streaming & live'};
  function titleFor(p:Page){return title[p]}
  return <div className="site-shell">
    <a className="skip-link" href="#main">Aller au contenu</a>
    <header className="site-header"><button className="wordmark" onClick={()=>navigate('home')} aria-label="Un Random, accueil">UN RANDOM<span>®</span><small>RÉSEAU DE PRODUCTION</small></button><nav aria-label="Navigation principale">{nav.map(([p,l])=><button key={p} className={page===p?'active':''} aria-current={page===p?'page':undefined} onClick={()=>navigate(p)}>{l}</button>)}</nav><Magnetic className="header-cta" onClick={()=>{setFormKind('quote');navigate('contact')}}>Parler d'un projet <ArrowUpRight size={15}/></Magnetic><button className="mobile-toggle" onClick={()=>setMenu(!menu)} aria-label={menu?'Fermer le menu':'Ouvrir le menu'} aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></header>
    {menu&&<nav className="mobile-nav" aria-label="Navigation mobile">{nav.map(([p,l])=><button key={p} onClick={()=>navigate(p)}>{l}<ChevronRight size={16}/></button>)}</nav>}
    <main id="main">
      {page==='home'?<>
        <section className="hero"><div className="hero-grain"/><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-inner"><div className="eyebrow" data-reveal><i/> STUDIO INDÉPENDANT · RÉSEAU CRÉATIF</div><h1 data-reveal>Produire mieux.<br/><em>Créer ensemble.</em></h1><p data-reveal>Un Random réunit les talents, les idées et les moyens de production pour donner vie aux projets audiovisuels, visuels et événementiels.</p><div className="hero-actions" data-reveal><Magnetic className="button-gold" onClick={()=>navigate('contact')}>Présenter un projet <ArrowRight size={16}/></Magnetic><Magnetic className="button-line" onClick={()=>navigate('portfolio')}>Voir les réalisations</Magnetic></div><div className="hero-index"><span>01 / 04</span><span>PRODUCTION · IMAGE · ÉVÉNEMENT</span></div></div><div className="hero-side">UR<span>—</span>01</div><div className="hero-scroll">SCROLL <span/></div></section>
        <section className="intro-strip"><span data-reveal>01 / QUI NOUS SOMMES</span><p data-reveal>Une structure agile, un réseau de production, une seule exigence : <b>faire les choses proprement.</b></p><button data-reveal onClick={()=>navigate('services')}>Découvrir nos expertises <ArrowUpRight size={15}/></button></section>
        <section className="section"><SectionHead number="02" title="Un réseau de compétences" text="De la première idée à la livraison, les bons profils au bon endroit."/><div className="expertise-grid">{[['01','Production audiovisuelle','Captation, réalisation, montage et post-production.'],['02','Identité & design','Direction artistique, branding et contenus visuels.'],['03','Événementiel','Couverture, activation et production sur le terrain.']].map(x=><article key={x[0]} data-reveal><small>{x[0]}</small><h3>{x[1]}</h3><p>{x[2]}</p><button onClick={()=>navigate('services')}>Explorer <ArrowUpRight size={14}/></button></article>)}</div></section>
        <section className="section dark-section"><SectionHead number="03" title="Quelques projets" text="Des formats pensés pour les publics, les lieux et les histoires."/><div className="card-grid">{featured.length?featured.map((x,i)=>card(x,'Projet',i)):<Empty loading={loading} label="Les projets publiés apparaîtront ici."/>}</div><button className="text-link" onClick={()=>navigate('portfolio')}>Tout le portfolio <ArrowRight size={16}/></button></section>
        <section className="network-band"><div><small>LE RÉSEAU UN RANDOM</small><h2>Des talents singuliers.<br/><em>Une production cohérente.</em></h2></div><p>Chaque projet appelle les bonnes compétences. Découvrez les profils qui composent notre réseau.</p><Magnetic className="button-line" onClick={()=>navigate('collaborateurs')}>Explorer le réseau <ArrowUpRight size={16}/></Magnetic></section>
        <section className="contact-band"><div><small>UN PROJET EN TÊTE ?</small><h2>On construit la suite<br/><em>ensemble.</em></h2></div><Magnetic className="button-gold" onClick={()=>navigate('contact')}>Nous contacter <ArrowUpRight size={16}/></Magnetic></section>
      </>:<>
        <section className="page-hero"><div className="eyebrow" data-reveal><i/> UN RANDOM / {page.toUpperCase()}</div><h1 data-reveal>{title[page]}</h1><p data-reveal>{serviceLandingPages[page]?.intro||(page==='services'?'Des expertises complémentaires, réunies autour de la production.':page==='portfolio'?'Une sélection de productions, de collaborations et de projets.':page==='collaborateurs'?'Créateurs, techniciens et partenaires réunis dans un même réseau.':page==='evenements'?'Nos prochaines dates et les événements couverts par le réseau.':'Un brief, une idée ou un besoin précis : le premier échange commence ici.')}</p></section>
        {page==='services'&&<section className="section"><div className="expertise-grid service-pillars" data-reveal>{serviceRoutes.map(([route,label,description],i)=><article key={route}><small>{String(i+1).padStart(2,'0')}</small><h3>{label}</h3><p>{description}</p><button onClick={()=>navigate(route)}>Découvrir <ArrowUpRight size={14}/></button></article>)}</div>{(data.services||[]).length?Object.entries((data.services||[]).reduce((groups:Record<string,Item[]>,item)=>{const key=String(item.category||'Autres');(groups[key]||(groups[key]=[])).push(item);return groups},{})).sort(([a],[b])=>a.localeCompare(b,'fr')).map(([category,services])=><div className="service-category-group" key={category}><div className="service-category-heading"><span>EXPERTISES / {category.toUpperCase()}</span><h2>{category}</h2></div><div className="card-grid">{services.map((x,i)=><article className="service-public-card" key={x.id||i} data-reveal><small>{x.subcategory||'PRESTATION'}</small><h3>{x.title}</h3><p>{x.description||x.details||'Prestation sur demande.'}</p>{x.price_label&&<strong>{x.price_label}</strong>}<button onClick={()=>navigate('contact')}>Demander un devis <ArrowUpRight size={14}/></button></article>)}</div></div>):<Empty loading={loading} label="Les expertises publiées apparaîtront ici."/>}</section>}
        {serviceLandingPages[page]&&<section className="section"><div className="section-head" data-reveal><small>EXPERTISE / UN RANDOM</small><div><h2>Une production pensée pour votre usage.</h2><p>{serviceLandingPages[page]!.intro}</p></div></div><div className="expertise-grid">{serviceLandingPages[page]!.points.map((point,i)=><article key={point.title} data-reveal><small>{String(i+1).padStart(2,'0')}</small><h3>{point.title}</h3><p>{point.text}</p></article>)}</div><div className="join-band" data-reveal><div><small>PARLONS DE VOTRE PROJET</small><h2>{serviceLandingPages[page]!.cta}</h2></div><Magnetic className="button-gold" onClick={()=>{setFormKind('quote');navigate('contact')}}>Demander un devis <ArrowRight size={15}/></Magnetic></div></section>}{page==='portfolio'&&<section className="section"><div className="filter-row" data-reveal aria-label="Filtrer les projets">{categories.map(c=><button key={c} className={portfolioFilter===c?'active':''} onClick={()=>setPortfolioFilter(c)}>{c}</button>)}</div><div className="card-grid">{filteredPortfolio.length?filteredPortfolio.map((x,i)=>card(x,'Projet',i)):<Empty loading={loading} label="Aucun projet dans cette catégorie pour le moment."/>}</div></section>}
        {page==='collaborateurs'&&<section className="section">{collaboratorCategoryOptions.length>0&&<div className="collaborator-filters" data-reveal aria-label="Filtrer les collaborateurs"><label>Grande catégorie<select value={collaboratorCategoryFilter} onChange={e=>{setCollaboratorCategoryFilter(e.target.value);setCollaboratorSubcategoryFilter('')}}><option value="">Toutes les catégories</option>{collaboratorCategoryOptions.map(x=><option key={x} value={x}>{x}</option>)}</select></label><label>Sous-catégorie<select value={collaboratorSubcategoryFilter} onChange={e=>setCollaboratorSubcategoryFilter(e.target.value)}><option value="">Toutes les sous-catégories</option>{collaboratorSubcategoryOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Trier par<select value={collaboratorSort} onChange={e=>setCollaboratorSort(e.target.value)}><option value="name">Nom</option><option value="followers">Nombre de followers</option><option value="satisfied_clients">Clients satisfaits</option></select></label><label>Ordre<select value={collaboratorSortDirection} onChange={e=>setCollaboratorSortDirection(e.target.value as 'asc'|'desc')}><option value="asc">Croissant</option><option value="desc">Décroissant</option></select></label><span>{filteredCollaborators.length} profil{filteredCollaborators.length>1?'s':''}</span></div>}<div className="collaborator-grid">{filteredCollaborators.length?filteredCollaborators.map(collaboratorCard):<Empty loading={loading} label={(data.collaborators||[]).length?"Aucun profil dans cette sélection.":"Les profils publics du réseau apparaîtront ici."}/>}</div><div className="join-band" data-reveal><div><small>VOUS SOUHAITEZ NOUS REJOINDRE ?</small><h2>Faisons connaissance.</h2></div><Magnetic className="button-gold" onClick={()=>{setFormKind('application');navigate('contact')}}>Proposer ma candidature <ArrowRight size={15}/></Magnetic></div></section>}
        {page==='evenements'&&<section className="section"><div className="card-grid">{(data.events||[]).length?data.events.map((x,i)=>card(x,'Événement',i)):<Empty loading={loading} label="Les prochains événements seront annoncés ici."/>}</div><div className="join-band" data-reveal><div><small>UN ÉVÉNEMENT À NOUS SIGNALER ?</small><h2>Faites-nous découvrir<br/><em>une prochaine date.</em></h2></div><Magnetic className="button-gold" onClick={()=>{setFormKind('event-suggestion');navigate('contact')}}>Suggérer un événement <ArrowRight size={15}/></Magnetic></div></section>}
        {page==='contact'&&<section className="section contact-layout"><div className="contact-copy" data-reveal><small>FORMULAIRE DE CONTACT</small><h2>Chaque projet commence<br/><em>par une conversation.</em></h2><p>Décrivez votre besoin. Nous reviendrons vers vous avec les bonnes questions et les bons interlocuteurs.</p><div className="contact-detail"><Mail size={17}/> contact@unrandom.fr</div></div><form className="contact-form" onSubmit={submit} data-reveal><div className="form-tabs">{(['contact','quote','application','event-suggestion'] as const).map(k=><button type="button" className={formKind===k?'active':''} onClick={()=>setFormKind(k)} key={k}>{k==='contact'?'Contact':k==='quote'?'Demande de devis':k==='application'?'Candidature':'Suggérer un événement'}</button>)}</div>{formKind==='quote'&&<div className="quote-fields"><label>Prestation principale<select required value={form.service} onChange={e=>setForm({...form,service:e.target.value})}><option value="">Choisir une expertise</option>{['Production audiovisuelle','Photographie & vidéo','Graphisme & identité visuelle','Événementiel & activation','Marketing & communication','Création de contenu','Streaming & live','Accompagnement de talents','Autre / à définir'].map(x=><option key={x} value={x}>{x}</option>)}</select></label><div className="form-row"><label>Budget estimé<select value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})}><option value="">À définir</option>{['Moins de 500 €','500 à 1 500 €','1 500 à 3 000 €','3 000 à 7 500 €','7 500 à 15 000 €','Plus de 15 000 €'].map(x=><option key={x} value={x}>{x}</option>)}</select></label><label>Échéance<select value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})}><option value="">À définir</option>{['Dès que possible','Sous 1 mois','Dans 1 à 3 mois','Dans 3 à 6 mois','Plus de 6 mois'].map(x=><option key={x} value={x}>{x}</option>)}</select></label></div><label>Précisions complémentaires<textarea rows={3} maxLength={4000} value={form.details} onChange={e=>setForm({...form,details:e.target.value})} placeholder="Livrables, lieu, volume, contraintes, références…"/></label></div>}{formKind==='application'?<label>Nom complet<input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label>:formKind!=='event-suggestion'&&<label>Nom / Organisation<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}<div className="form-row"><label>E-mail<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Téléphone<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label></div>{formKind==='application'?<label>Catégorie<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="">Sélectionner</option>{['creator','photographer','videographer','designer','model','provider','manager','other'].map(x=><option key={x} value={x}>{human(x)}</option>)}</select></label>:formKind==='event-suggestion'?<><label>Nom de l’événement<input required maxLength={200} value={form.event_title} onChange={e=>setForm({...form,event_title:e.target.value})}/></label><div className="form-row"><label>Ville<input maxLength={160} value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>Date proposée<input type="date" value={form.proposed_date} onChange={e=>setForm({...form,proposed_date:e.target.value})}/></label></div><label>Lien officiel<input type="url" maxLength={1000} value={form.external_url} onChange={e=>setForm({...form,external_url:e.target.value})} placeholder="https://…"/></label></>:<label>{formKind==='quote'?'Objet de la demande':'Sujet'}<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>}<label>Votre message<textarea rows={5} required value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Présentez votre projet ou votre démarche…"/></label><Magnetic type="submit" className="button-gold form-submit">{busy?<LoaderCircle className="spin"/>:'Envoyer la demande'} <ArrowRight size={16}/></Magnetic>{toast&&<div className="form-feedback" role="status">{toast}</div>}</form></section>}
      </>}
    </main>
    <footer className="site-footer"><div className="footer-brand"><span>UN RANDOM<span>®</span></span><small>RÉSEAU DE PRODUCTION</small><p>Une structure agile, un réseau créatif.</p></div><div className="footer-links"><b>EXPLORER</b>{nav.map(([p,l])=><button key={p} onClick={()=>navigate(p)}>{l}</button>)}</div><div className="footer-links"><b>CONTACT</b><a href="mailto:contact@unrandom.fr">contact@unrandom.fr</a><span>France · Production & création</span></div><div className="footer-bottom"><span>© {new Date().getFullYear()} UN RANDOM</span><span>RÉSEAU DE PRODUCTION <i>·</i> TOUS DROITS RÉSERVÉS</span></div></footer>
    {loading&&<div className="loading-note"><LoaderCircle className="spin"/> Connexion au réseau…</div>}{error&&<div className="api-note" role="status">{error}</div>}{toast&&page!=='contact'&&<div className="toast-note"><CheckCircle2 size={16}/>{toast}</div>}
    {selectedCollaborator&&<div className="profile-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedCollaborator(null)}}><section className="profile-panel" role="dialog" aria-modal="true" aria-label={'Profil de '+collaboratorName(selectedCollaborator)}><button className="profile-close" onClick={()=>setSelectedCollaborator(null)} aria-label="Fermer le profil"><X/></button><div className="profile-cover">{(selectedCollaborator.avatar_key||selectedCollaborator.image_key)&&<img src={image(selectedCollaborator.avatar_key||selectedCollaborator.image_key)} alt={collaboratorName(selectedCollaborator)}/>}<span>UN RANDOM / TALENT PROFILE</span></div><div className="profile-content"><small>COLLABORATEUR·RICE</small><h2>{collaboratorName(selectedCollaborator)}</h2><p>{selectedCollaborator.bio||selectedCollaborator.description||'Profil du réseau Un Random.'}</p>{selectedCollaborator.social_audience?.show_total_followers&&selectedCollaborator.social_audience?.total_followers!==null&&<section className="profile-audience"><small>AUDIENCE CUMULÉE</small><strong>{Number(selectedCollaborator.social_audience.total_followers).toLocaleString('fr-FR')}</strong><span>abonnés sur les plateformes affichées</span><div>{(selectedCollaborator.social_audience.platforms||[]).filter((a:any)=>a.followers!==null).map((a:any)=><div key={a.platform}><span>{human(a.platform)}</span><b>{Number(a.followers).toLocaleString('fr-FR')}</b></div>)}</div></section>}<div className="profile-specialties">{collaboratorTaxonomyEntries(selectedCollaborator).map(t=><span key={t.tag}>{t.label}</span>)}</div>{(selectedCollaborator.website_url||selectedCollaborator.social_accounts?.length>0)&&<div className="profile-socials" aria-label="Liens du collaborateur">{safeHref(selectedCollaborator.website_url)&&<a className="profile-social-icon" href={safeHref(selectedCollaborator.website_url)} target="_blank" rel="noreferrer" aria-label="Site web" title="Site web"><Globe2 size={17}/></a>}{(selectedCollaborator.social_accounts||[]).filter((a:any)=>safeHref(a.url)).map((a:any)=><a className="profile-social-icon" key={a.id||a.url} href={safeHref(a.url)} target="_blank" rel="noreferrer" aria-label={human(a.platform)} title={human(a.platform)}><SocialIcon platform={a.platform}/></a>)}</div>}<div className="profile-projects"><div className="profile-project-head"><small>PORTFOLIO ASSOCIÉ</small><span>{collaboratorProjects.length.toString().padStart(2,'0')} PROJET(S)</span></div><div className="card-grid">{collaboratorProjects.length?collaboratorProjects.map((x,i)=>card(x,'Projet',i)):<p className="profile-empty">Les réalisations associées à ce profil apparaîtront ici dès leur publication dans le CRM.</p>}</div></div></div></section></div>}
  </div>;
}
function Empty({loading,label}:{loading:boolean;label:string}){return <div className="empty-content">{loading?'Chargement des contenus…':label}</div>}

export default App;
