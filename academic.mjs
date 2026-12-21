// Run with node academic.mjs. Content comes from publications.bib and mentoring.json.
// Mentoring rows: name, title, year, ongoing, level (0–4), university, co-supervision.
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync as copy} from 'node:fs'
const base='https://lalvim.github.io',mail='mailto:alvim.lgm@gmail.com'
const lattes='https://lattes.cnpq.br/3810771931191838',orcid='https://orcid.org/0000-0002-1611-7559',git='https://github.com/lalvim'
const profiles=[['Lattes',lattes],['ORCID',orcid],['Google Scholar','https://scholar.google.com/scholar?q=%22Leandro+Alvim%22'],['DBLP','https://dblp.org/search?q=Leandro%20Alvim'],['GitHub',git]]
const archive=[[["Professor Leandro Alvim participa de podcast","https://cursos.ufrrj.br/grad/cc-ni/professor-do-dcc-participa-de-podcast/"],["Mulheres no Direito Digital e Novas Tecnologias","https://cursos.ufrrj.br/grad/cc-ni/professor-da-ufrrj-leandro-alvim-aborda-fundamentos-de-inteligencia-artificial-em-palestra-remota-para-grupo-de-pesquisa-mulheres-no-direito-digital-e-nas-novas-tecnologias/"],["Apresentação do professor Leandro Alvim na Semana Nacional de Ciência e Tecnologia de 2023","https://cursos.ufrrj.br/grad/cc-ni/apresentacao-do-professor-leandro-alvim-na-snct/"],["Rural assina acordo de cooperação com o COB","https://portal.ufrrj.br/rural-assina-acordo-com-o-cob/"],["Pesquisadores da UFRRJ, em Nova Iguaçu, criam sistema para diagnosticar a Covid-19","https://extra.globo.com/noticias/rio/pesquisadores-da-ufrrj-em-nova-iguacu-criam-sistema-para-diagnosticar-covid-19-24394968.html"],["Os empregos vão se transformar com a inteligência artificial","https://cbn.globoradio.globo.com/media/audio/145929/os-empregos-vao-se-transformar-com-inteligencia-ar.htm"]],[["Seminário sobre Modelos de Linguagem","https://www.youtube.com/watch?v=wDaG-Kh5shc&t=2955s"],["Seminário sobre Inteligência Artificial","https://www.youtube.com/watch?v=mqYgAYILrSk"],["Seminário sobre Desenvolvimento de um Sistema Inteligente","https://www.youtube.com/watch?v=0AbGrwFdgx0&t=1883s"]]]
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const people=JSON.parse(read('mentoring.json','utf8'))
const bib=read('publications.bib','utf8').trim().split(/\n\s*(?=@)/).map(raw=>{
 const [,type,id]=raw.match(/^@(\w+)\{([\w-]+),/)
 const fields=Object.fromEntries([...raw.matchAll(/^\s*(\w+)\s*=\s*\{(.*)\},?$/gm)].map(([,k,v])=>[k,v.replace(/^\{(.*)\}$/,'$1').replaceAll('\\&','&')]))
 if(!fields.title||!fields.author||!fields.year)throw Error(id)
 return {raw,type,id,...fields}
}).sort((a,b)=>b.year-a.year)
const slugs=['','projects','publications','supervision','teaching','software','blog','cv','seminar']
const urls=[]
mkdirSync('dist',{recursive:true})
copy('public/profile.jpg','dist/profile.jpg')
for(const f of ['publications.bib','site.css'])copy(f,'dist/'+f)
const js=String.raw`
const by=id=>document.getElementById(id)
by('menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',by('nav').classList.toggle('open'))
by('theme').onclick=()=>{
 const d=document.documentElement
 d.dataset.theme=d.dataset.theme==='dark'?'light':'dark'
 try{localStorage.setItem('appearance',d.dataset.theme)}catch{}
}
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
function filter(){
 let n=0
 for(const el of document.querySelectorAll('[data-kind]')){
 el.hidden=!(fold(el.textContent).includes(fold(by('search').value.trim())) && ['kind','year','topic'].every(key=>!by(key)?.value||el.dataset[key]===by(key).value))
 if(!el.hidden)n++
 }
 by('count').textContent=n+' / '+document.querySelectorAll('[data-kind]').length
}
document.querySelectorAll('.filters input,.filters select').forEach(el=>el.oninput=filter)
for(const b of document.querySelectorAll('details button'))b.onclick=async()=>{
 const pre=b.previousElementSibling
 try{await navigator.clipboard.writeText(pre.textContent);b.textContent='✓ BibTeX'}
 catch{const r=document.createRange();r.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Ctrl / ⌘ + C'}
}
`
write('dist/ui.js',js)
const art='<div class="portrait"><svg aria-hidden="true" viewBox="0 0 400 400" fill="none"><circle cx="200" cy="200" r="176" stroke="currentColor" opacity=".35"/><circle cx="200" cy="200" r="191" stroke="currentColor" stroke-dasharray="1 7"/><path d="M22 208L90 49L303 36L382 176L338 330L146 379L28 278Z" stroke="currentColor" opacity=".48"/>'+[[22,208],[90,49],[303,36],[382,176],[338,330],[146,379],[28,278]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i%3?5:9)+'" fill="'+(i%3?'currentColor':'#d89a47')+'"/>').join('')+'</svg><img style="object-position:12% center" src="/profile.jpg" alt="Leandro Alvim" fetchpriority="high"></div>'
for(const pt of [false,true]){
 const t=(en,br)=>pt?br:en,lang=t('en','pt-BR')
 const names=t(['Home','Research','Publications','Supervision','Teaching','Software','News','CV','Seminars'],['Início','Pesquisa','Publicações','Orientações','Ensino','Software','Notícias','CV','Seminários'])
 const url=(i,p=pt)=>(p?'/pt/':'/')+(i?slugs[i]+'/':'')
 const link=(u,s,c='')=>'<a class="'+c+'" href="'+esc(u)+'">'+s+'</a>'
 const more=(i,s=names[i])=>link(url(i),s+' →')
 const row=(a,b='')=>'<div class="row"><h2>'+a+'</h2>'+b+'</div>'
 const section=(a,b,c='')=>'<section>'+row(a,c)+b+'</section>'
 const tag=s=>'<div class="meta">'+s+'</div>'
 const entry=(a,b,c='',attrs='')=>'<article class="entry" '+attrs+'>'+tag(a)+'<div><h3>'+b+'</h3>'+c+'</div></article>'
 const card=(a,b,c,d='')=>'<article class="card">'+tag(a)+'<h3>'+b+'</h3><p>'+c+'</p>'+d+'</article>'
 const grid=cards=>'<div class="grid">'+cards.join('')+'</div>'
 const links='<div class="links">'+profiles.map(([n,u])=>link(u,(['DBLP','Google Scholar'].includes(n)?t('Search ','Buscar no '):'')+n+' ↗')).join('')+'</div>'
 const contact=link(mail,t('Email me','Enviar e-mail')+' ↗','button')
 const invite='<aside class="call" id="contact">'+row(t('Interested in working together?','Interesse em trabalhar comigo?'))+'<p>'+t('For research collaborations or supervision, email me a brief research question, your background and the program you are considering.','Para propor uma colaboração ou conversar sobre orientação, envie uma pergunta de pesquisa, um breve resumo da sua formação e o programa de interesse.')+'</p>'+link(mail,mail.slice(7)+' ↗')+'</aside>'
 const kinds={article:t('Journal','Periódico'),incollection:t('Chapter','Capítulo'),inproceedings:t('Conference','Congresso')}
 const areas=t(['Fairness','Language & society','Recommender systems','Learning & applications'],['Equidade','Linguagem e sociedade','Recomendação','Aprendizado e aplicações'])
 const area=id=>[437,438,439,442].includes(id)?0:[443,446,453,454,460,461,463].includes(id)?1:[440,445,449].includes(id)?2:3
 const fmt=s=>s.replace(/[A-ZÀ-Ü]{3,}/g,m=>['EPJ','IEEE','IASTED','III','XIII','ICCSA'].includes(m)?m:m[0]+m.slice(1).toLowerCase())
 function paper(p,small=false){
 const title=esc(p.title), kind=kinds[p.type], venue=esc(fmt(p.journal||p.booktitle))
 const authors=p.author.split(' and ').map(x=>esc(fmt(x.split(', ').reverse().join(' ')))).join(', ')
 return entry(p.year+' · '+kind+(p.year==='2027'?'<br>'+t('Volume year','Ano do volume'):''),p.doi?link('https://doi.org/'+p.doi,title+' ↗'):title,
 '<p>'+venue+(p.volume?' · '+p.volume:'')+(p.publisher?' · '+p.publisher:'')+'</p>'+(small?more(2,t('Citation','Referência')).replace('publications/','publications/#'+p.id):
 '<p>'+authors+'</p>'+(p.doi?link('https://doi.org/'+p.doi,'DOI '+p.doi+' ↗'):'')+'<details><summary>BibTeX</summary><pre>'+esc(p.raw)+'</pre><button>'+t('Copy','Copiar')+' BibTeX</button></details>'),
 small?'':'id="'+p.id+'" data-kind="'+kind+'" data-topic="'+areas[area(+p.id.slice(5))]+'" data-year="'+p.year+'"')
 }
 const select=(id,title,arr)=>'<select id="'+id+'" aria-label="'+title+'"><option value="">'+title+'</option>'+[...new Set(arr)].map(v=>'<option>'+v+'</option>').join('')+'</select>'
 const filters=(placeholder,a,b,c,n)=>'<div class="filters"><input type="search" id="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'">'+select('kind',t('All types','Todos os tipos'),a)+select('year',t('All years','Todos os anos'),b)+select('topic',t('Topic or status','Tema ou situação'),c)+'</div><output id="count" aria-live="polite">'+n+' / '+n+'</output>'
 const focus=grid([
 card('01 / '+t('Machine learning','Aprendizado de máquina'),t('Fairness & robustness','Equidade e robustez'),t('How does bias in training labels affect the decisions a classifier makes for different groups?','Como o viés nos rótulos de treino afeta as decisões de um classificador para diferentes grupos?'),link(url(2)+'#alvim439','SLF-FST →')),
 card('02 / '+t('Language models','Modelos de linguagem'),t('Agents & behavior','Agentes e comportamento'),t('How do personality traits and moral foundations shape negotiation between language model agents?','Como traços de personalidade e fundamentos morais influenciam negociações entre agentes baseados em modelos de linguagem?'),more(1,t('Current project','Projeto atual'))),
 card('03 / '+t('Digital humanities','Humanidades digitais'),t('Language & society','Linguagem e sociedade'),t('What can computational analysis reveal about prejudice and conspiracy theories in Brazilian online forums?','O que a análise computacional revela sobre preconceito e teorias conspiratórias em fóruns brasileiros?'),link(url(2)+'#alvim443',t('Read the study →','Ver estudo →')))
 ])
 const news=entry('2026',t('Co-chair at KDMiLe 2026','Cocoordenação do KDMiLe 2026'),'<p>'+t('Symposium on Knowledge Discovery, Mining and Learning.','Simpósio de Descoberta de Conhecimento, Mineração e Aprendizado.')+'</p>')+
 entry('2026',t('Responsible AI in digital humanities','IA responsável nas humanidades digitais'),'<p>II Fórum Global de Humanidades Digitais e Linguagens · I Simpósio Interdisciplinar de Humanidades Digitais</p>')+
 entry('2026',t('Two chapters in Humanizing Technology','Dois capítulos em Humanizing Technology'),'<p>'+t('Language model bias in English teaching and conspiracy theories in Brazilian forums.','Viés de modelos de linguagem no ensino de inglês e teorias conspiratórias em fóruns brasileiros.')+'</p>'+more(2))
 const role=t('Associate Professor of Computer Science','Professor Associado III de Ciência da Computação')
 const org=t('Federal Rural University of Rio de Janeiro','Universidade Federal Rural do Rio de Janeiro')
 const home='<div class="hero"><div><div class="eyebrow">UFRRJ &nbsp; / &nbsp; Nova Iguaçu, '+t('Brazil','Brasil')+'</div><h1>Leandro Alvim</h1><p class="lead">'+role+'</p><p>'+t('I study how machine learning systems respond to bias in data and how language models behave in social settings. My work connects artificial intelligence, data science and digital humanities.','Investigo como sistemas de aprendizado de máquina respondem a vieses nos dados e como modelos de linguagem se comportam em situações sociais. Minha pesquisa reúne inteligência artificial, ciência de dados e humanidades digitais.')+'</p><div class="actions">'+link(url(2),names[2]+' →','button primary')+contact+'</div>'+links+'</div>'+art+'</div>'+
 section(t('Research questions','Perguntas de pesquisa'),focus,more(1))+
 section(t('Selected publications','Publicações selecionadas'),[439,438,440,442,443].map(i=>paper(bib.find(p=>p.id==='alvim'+i),true)).join(''),more(2,t('All publications','Todas as publicações')))+section(names[6],news,more(6))+invite
 const research=entry(t('Since 2026 · Lead','Desde 2026 · Coordenação'),t('Decision-making, negotiation and social deliberation with LLM agents','Decisão, negociação e deliberação social com agentes de IA'),'<p>'+t('With Ronaldo e Silva Vieira, I investigate whether conditioning large language models on Big Five traits and Moral Foundations Theory changes how agents negotiate and reach collective decisions.','Com Ronaldo e Silva Vieira, investigo se condicionar grandes modelos de linguagem a traços do Big Five e à Teoria dos Fundamentos Morais altera a forma como agentes negociam e tomam decisões coletivas.')+'</p>'+more(3))+focus+
 section(t('Projects & studies','Projetos e estudos'),[
 ['2022–2023','Pythia & Heracles',t('In partnership with the Brazilian Olympic Committee, Pythia addressed athletes’ questions about doping. Heracles examined discussions of performance-enhancing substances on social media. I coordinated the Intelligent Systems for Sports project at UFRRJ.','Em parceria com o Comitê Olímpico do Brasil, o Pythia respondia a dúvidas de atletas sobre doping. O Heracles analisava discussões sobre substâncias de melhora de desempenho nas redes sociais. Coordenei o projeto Sistemas Inteligentes para Esportes na UFRRJ.'),archive[0][3][1]],
 ['2020–2022','XRayCovid-19 · AICovid',t('With Filipe Braida and colleagues, I developed software for COVID-19 screening. XRayCovid-19 focused on chest radiographs.','Com Filipe Braida e colaboradores, desenvolvi programas de apoio à triagem de Covid-19. O XRayCovid-19 analisava radiografias de tórax.'),url(5)],
 ['2022',t('Voting patterns in Brazil’s Supreme Court','Padrões de votação no Supremo Tribunal Federal'),t('Jeferson Huaracha’s master’s research compared patterns of judicial disagreement in habeas corpus and constitutional review cases.','Na dissertação de Jeferson Huaracha, comparamos divergências entre ministros em habeas corpus e ações diretas de inconstitucionalidade.'),'https://tede.ufrrj.br/jspui/handle/jspui/6538'],
 ['2024–2026',t('Hate speech and conspiracies','Discurso de ódio e conspirações'),t('With Adriano Beringuy, I studied language in Brazilian anonymous forums, including anti-vaccine discourse.','Com Adriano Beringuy, estudei a linguagem de fóruns anônimos brasileiros, incluindo o discurso antivacina.'),url(2)+'#alvim443'],
 ['2024–2026',t('Algorithmic fairness','Equidade algorítmica'),t('We study how label noise and regularization affect disparities in classification. SLF-FST progressively changes labels to measure how sensitive fairness metrics are to biased data.','Estudamos o efeito do ruído nos rótulos e da regularização nas disparidades de classificação. O SLF-FST altera rótulos progressivamente para medir a sensibilidade das métricas de equidade ao viés.'),url(2)+'#alvim439'],
 ['2017–2026',t('Recommender systems','Sistemas de recomendação'),t('From autoencoders to robust collaborative filtering, I investigate how to learn preferences from noisy ratings.','De autoencoders à filtragem colaborativa robusta, investigo como aprender preferências a partir de avaliações com ruído.'),url(2)+'#alvim440']
 ].map(([y,h,d,u])=>entry(y,h,'<p>'+d+'</p>'+link(u,t('Related work →','Ver material →')))).join(''))
 const pubs=link('/publications.bib',t('Download bibliography','Baixar bibliografia')+' ↓','button')+
 filters(t('Search by title, author or venue','Buscar título, autor ou veículo'),Object.values(kinds),bib.map(p=>p.year),areas,bib.length)+bib.map(p=>paper(p)).join('')
 const levels=t(['PhD','Master’s','Undergraduate thesis','Undergraduate research','Teaching assistantship'],['Doutorado','Mestrado','TCC','Iniciação científica','Monitoria'])
 const status=active=>active?t('Ongoing','Em andamento'):t('Completed','Concluída')
 const supervision=filters(t('Search by name, topic or institution','Buscar nome, tema ou instituição'),levels,people.map(x=>x[2]).sort().reverse(),[status(true),status(false)],people.length)+
 people.map(([name,title,y,active,k,uni,co])=>entry(status(active)+'<br>'+(active?t('Since ','Desde '):'')+y,esc(name),'<p><strong>'+levels[k]+' · '+uni+' · '+(co?t('Co-supervisor','Coorientação'):t('Supervisor','Orientação'))+'</strong></p>'+(title?'<p lang="pt-BR">'+esc(title)+'</p>':''),'data-year="'+y+'" data-kind="'+levels[k]+'" data-topic="'+status(active)+'"')).join('')+invite
 const teaching=[
 ['UFRRJ',t('Machine learning','Aprendizado de máquina'),t('Generalization, model selection, classification, regression and ensembles.','Generalização, seleção de modelos, classificação, regressão e ensembles.')],
 ['UFRRJ',t('Data mining','Mineração de dados'),t('Clustering, association rules, dimensionality reduction and outlier detection.','Agrupamento, regras de associação, redução de dimensionalidade e detecção de anomalias.')],
 ['UFRRJ',t('Natural language processing','Processamento de linguagem natural'),t('Language modeling, sentiment analysis and text classification.','Modelagem de linguagem, análise de sentimentos e classificação de textos.')],
 ['UFRRJ',t('Neural networks','Redes neurais'),t('Perceptrons, convolutional and recurrent networks, attention and transformers.','Perceptrons, redes convolucionais e recorrentes, atenção e transformers.')],
 ['PGSC · IME',t('Deep learning','Aprendizado profundo'),t('Deep architectures, representation learning and the adaptation of language models.','Arquiteturas profundas, aprendizado de representações e adaptação de modelos de linguagem.')],
 ['PPGIHD · UFRRJ',t('Directed studies','Estudos dirigidos'),t('Research design and computational methods in digital humanities.','Desenho de pesquisa e métodos computacionais em humanidades digitais.')]
 ].map(([u,h,d])=>entry(u,h,'<p>'+d+'</p>')).join('')+section(t('Recorded talks','Aulas e palestras'),'',more(8))
 const software=[['2022','AICovid-v2','BR512022002678-3'],['2020','AICovid','BR512020002469-6'],['2020','XRayCovid-19','BR512020002470-0']].map(([y,n,r])=>entry(y,n,'<p>INPI · '+r+'</p>')).join('')+section(t('Research resources','Recursos de pesquisa'),'<div class="links">'+link(url(2)+'#alvim444',t('Screening platform paper','Artigo sobre a plataforma de triagem'))+link(git,'GitHub ↗')+link('/publications.bib','BibTeX ↓')+'</div><p>'+t('For code or dataset requests, please include the paper title and intended use in your email.','Para consultar a disponibilidade de código ou dados, envie o título do artigo e a finalidade de uso por e-mail.')+'</p>'+contact)
 const recordings=i=>archive[i].map(([h,u])=>entry(i?'YouTube':new URL(u).hostname.split('.')[0],link(u,esc(h)+' ↗'))).join('')
 const cv=links+section(t('Appointments','Vínculos'),entry('2010–',role,'<p>'+org+' · DCC / Instituto Multidisciplinar</p>')+entry('PPGIHD · UFRRJ',t('Permanent faculty member, Digital Humanities','Docente permanente em Humanidades Digitais'))+entry('PGSC · IME',t('Collaborating faculty member, Systems and Computing','Docente colaborador em Sistemas e Computação'))+entry('PESC · COPPE',t('Collaborating researcher, UFRJ','Pesquisador colaborador na UFRJ')))+
 section(t('Education','Formação'),entry('2013 · PUC-Rio',t('D.Sc. in Informatics','Doutorado em Informática'))+entry('2008 · UFRJ',t('M.Sc. in Informatics','Mestrado em Informática'))+entry('2005 · UFF',t('B.Sc. in Computer Science','Bacharelado em Ciência da Computação')))+
 section(t('Service & honors','Atuação e prêmios'),entry('2026','KDMiLe · Co-chair')+entry('2016 · ERSI-RJ',t('Best paper award','Prêmio de melhor trabalho'),more(2).replace('publications/','publications/#alvim461'))+entry('2010 · FAPERJ',t('Aluno Nota 10 doctoral scholarship','Bolsa de doutorado Aluno Nota 10')))+invite
 const pages=[home,research,pubs,supervision,teaching,software,news+section(t('Press archive','Arquivo de imprensa'),recordings(0),more(8)),cv,recordings(1)]
 const descriptions=[role+' · '+org,t('Machine learning, language processing, agents and digital humanities.','Aprendizado de máquina, processamento de linguagem natural, agentes e humanidades digitais.'),t('Journal articles, chapters and conference papers. Years follow the volumes listed in the Lattes CV.','Artigos em periódicos, capítulos e trabalhos completos em congressos. Os anos seguem os volumes registrados no Lattes.'),t('Research supervision and teaching assistantships. Dates indicate the start of ongoing projects or the year of completion.','Orientações, coorientações e monitorias. O ano indica o início dos trabalhos em andamento ou a conclusão dos demais.'),t('Selected undergraduate and graduate courses.','Disciplinas selecionadas de graduação e pós-graduação.'),t('Software co-developed with colleagues and registered at Brazil’s National Institute of Industrial Property.','Programas desenvolvidos em colaboração e registrados no Instituto Nacional da Propriedade Industrial.'),t('Academic activities, talks and press coverage.','Atividades acadêmicas, palestras e imprensa.'),'Leandro Guimarães Marques Alvim · '+role,t('Selected recordings in Portuguese.','Gravações selecionadas em português.')]
 pages.forEach((body,i)=>{
 const path=url(i),dir='dist'+path
 mkdirSync(dir,{recursive:true})
 urls.push(base+path)
 const title=(i?names[i]+' · Leandro Alvim':'Leandro Alvim · '+role)
 const ld=i===2?bib.map(p=>({'@context':'https://schema.org','@type':'ScholarlyArticle',headline:p.title,author:p.author.split(' and ').map(name=>({'@type':'Person',name})),datePublished:p.year,url:p.doi?'https://doi.org/'+p.doi:base+path+'#'+p.id})):
 {'@context':'https://schema.org','@type':'Person',name:'Leandro Guimarães Marques Alvim',alternateName:'Leandro Alvim',jobTitle:role,worksFor:{'@type':'Organization',name:org},sameAs:[lattes,orcid,git],url:base+url(0),image:base+'/profile.jpg'}
 const head='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><meta name="description" content="'+esc(descriptions[i])+'"><meta property="og:title" content="'+title+'"><meta property="og:image" content="'+base+'/profile.jpg"><meta property="og:url" content="'+base+path+'"><link rel="canonical" href="'+base+path+'"><link rel="alternate" hreflang="en" href="'+base+url(i,false)+'"><link rel="alternate" hreflang="pt-BR" href="'+base+url(i,true)+'"><link rel="stylesheet" href="/site.css"><script type="application/ld+json">'+JSON.stringify(ld).replaceAll('<','&lt;')+'</script><script>document.documentElement.className="js";try{document.documentElement.dataset.theme=localStorage.getItem("appearance")||"light"}catch{}</script><script defer src="/ui.js"></script></head>'
 const header='<body>'+link('#main',t('Skip to content','Pular para o conteúdo'),'skip')+'<header><div class="wrap bar">'+link(url(0),'<span>LA</span>Leandro Alvim','brand')+'<nav id="nav">'+names.slice(0,8).map((n,j)=>'<a href="'+url(j)+'"'+(j===(i===8?6:i)?' aria-current="page"':'')+'>'+n+'</a>').join('')+'</nav><div class="tools">'+link(url(i,!pt),t('PT','EN'))+'<button id="theme" aria-label="'+t('Switch color theme','Mudar tema')+'">◐</button><button id="menu" aria-controls="nav" aria-expanded="false">Menu</button></div></div></header>'
 const intro=i?'<div class="intro"><div class="eyebrow">Leandro Alvim · UFRRJ</div><h1>'+names[i]+'</h1><p class="lead">'+descriptions[i]+'</p></div>':''
 const footer='<footer><div class="wrap row"><div>Leandro Alvim · DCC / IM / UFRRJ<br>'+link(lattes,'Lattes · 18/12/2026')+'</div><div class="links">'+link(mail,'Email')+link(git,'GitHub')+link(orcid,'ORCID')+link('https://www.linkedin.com/in/leandro-alvim-1494b815','LinkedIn')+more(8)+'</div></div></footer></body></html>'
 write(dir+'index.html',head+header+'<main id="main" class="wrap">'+intro+body+'</main>'+footer)
 })
}
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
write('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
for(const u of urls){
 const file=new URL(u).pathname+'index.html'
 const html=read('dist'+file,'utf8')
 for(const [,href] of html.matchAll(/(?:href|src)="([/#][^"]*)"/g)){
 const target=new URL(href,u)
 const dest=target.pathname+(target.pathname.endsWith('/')?'index.html':'')
 if(dest.endsWith('.jpg')) continue
 const contents=read('dist'+dest,'utf8')
 if(target.hash&&!contents.includes('id="'+target.hash.slice(1)+'"'))throw Error(href)
 }
}
console.log(urls.length+' pages checked')
