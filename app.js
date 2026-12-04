
const links=[['index.html','Home'],['first-semester.html','Fall 2025'],['fall-2026.html','Fall 2026'],['lesson-plans.html','Lesson plans'],['reflections.html','Reflections']];
const current=location.pathname.split('/').pop()||'index.html';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs=text=>text.split(/\n\s*\n|\r?\n(?=[A-Z])/).filter(Boolean).map(p=>'<p>'+escape(p).replace(/\n/g,'<br>')+'</p>').join('');
function renderLesson(sections){return '<div class="artifact lesson-document">'+sections.map(s=>'<section><h3>'+escape(s.heading)+'</h3>'+(s.text?paragraphs(s.text):'')+(s.items?'<ul>'+s.items.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul>':'')+(s.table?'<div class="table-scroll"><table><caption>Lesson timing and activities</caption><thead><tr><th scope="col">Time</th><th scope="col">Activity</th><th scope="col">Instruction</th></tr></thead><tbody>'+s.table.map(row=>'<tr>'+row.map(t=>'<td>'+escape(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'')+'</section>').join('')+'</div>';}
function renderCitations(entry) {
  if (!entry.citations?.length) return '';
  const title = entry.citationHeading || (entry.sources ? 'Readings and examples' : 'Related materials');
  const list = entry.citations.map(source => '<li><a href="' + escape(source.url) + '">' + escape(source.label) + '</a></li>').join('');
  return '<section class="reflection"><h3>' + escape(title) + '</h3><ul>' + list + '</ul></section>';
}

function renderEntry(entry, index, data) {
  const id = escape(entry.id || 'entry-' + index);
  const sections = entry.lessonSections || (entry.lesson ? data.lessonSections : null);
  const fileTitle = escape(entry.fileTitle || 'Supporting material');
  const fileUrl = entry.file ? escape(entry.file) : '';
  const reflectionTitle = escape(entry.reflectionHeading || 'Looking back');

  const body = entry.body
    ? '<div class="artifact prose"><span class="artifact-label">' + escape(entry.artifactLabel || 'Original writing') + '</span>' + paragraphs(entry.body) + '</div>'
    : '';
  const file = fileUrl
    ? '<div class="document-frame"><h3>' + fileTitle + '</h3><p><a class="primary-link" href="' + fileUrl + '">Open PDF</a></p><object data="' + fileUrl + '" type="application/pdf" aria-label="' + fileTitle + '"><p>Use the link above to open the PDF.</p></object></div>'
    : '';
  const transcript = entry.slideTranscript
    ? '<details class="supporting"><summary>Read presentation transcript</summary><div class="artifact prose">' + paragraphs(entry.slideTranscript) + '</div></details>'
    : '';
  const supporting = entry.supportingText
    ? '<details class="supporting" open><summary>Discussion readings and prompts</summary><div class="artifact prose">' + paragraphs(entry.supportingText) + '</div></details>'
    : '';
  const sources = entry.sources
    ? '<section class="reflection"><h3>Sources informing the lesson</h3>' + paragraphs(entry.sources) + '</section>'
    : '';
  const reflection = entry.reflection
    ? '<aside class="reflection" aria-labelledby="' + id + '-reflection"><h3 id="' + id + '-reflection">' + reflectionTitle + '</h3>' + paragraphs(entry.reflection) + '</aside>'
    : '';
  const empty = (!body && !sections && !file)
    ? '<p class="empty">' + escape(entry.pending || 'Materials coming soon.') + '</p>'
    : '';

  return '<article class="entry" id="' + id + '"><span class="number">' + String(index + 1).padStart(2, '0') + '</span><div class="entry-content"><h2>' + escape(entry.title) + '</h2><p class="entry-meta">' + escape(entry.description) + '</p>' + body + (sections ? renderLesson(sections) : '') + file + transcript + supporting + sources + reflection + renderCitations(entry) + empty + '</div></article>';
}
async function render(){
 const response=await fetch('content.json');if(!response.ok)throw new Error('Could not load portfolio content');const data=await response.json();
 document.querySelector('header').innerHTML='<a class="brand" href="index.html">'+escape(data.siteName)+'<span>.</span></a><nav aria-label="Main navigation">'+links.map(([url,label])=>'<a href="'+url+'" '+(url===current?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
 const key=current.replace('.html',''),page=data.pages[key];document.title=(page?page.title:'Home')+' | '+data.siteName;
 const main=document.querySelector('main');
 if(page){main.innerHTML='<div class="page-head"><div class="eyebrow">Undergraduate teaching portfolio</div><h1>'+escape(page.title)+'</h1><p class="intro">'+escape(page.intro)+'</p></div>'+(['first-semester','fall-2026','lesson-plans'].includes(key)?'<nav class="artifact-nav" aria-label="First-semester artifacts">'+page.entries.map((e,i)=>'<a href="#'+e.id+'">'+String(i+1).padStart(2,'0')+' · '+escape(e.title)+'</a>').join('')+'</nav>':'')+page.entries.map((e,i)=>renderEntry(e,i,data)).join('');}
 else{main.innerHTML='<section class="hero"><div><div class="eyebrow">Writing for the Health Professions</div><h1>Health communication.<br>Teaching in practice.</h1><p class="intro">'+escape(data.homeIntro)+'</p><a class="primary-link" href="first-semester.html">Read my first-semester collection →</a></div><div class="folio" aria-hidden="true"><small>Teaching / Writing / Reflection</small><strong>Writing.<br>Teaching.<br>Impact.</strong><small>Fall 2025 / Fall 2026</small></div></section><section aria-labelledby="collection"><div class="section-title"><h2 id="collection">Explore the portfolio</h2><span>Practice, evidence, and reflection</span></div><div class="grid">'+Object.entries(data.pages).map(([id,p],i)=>'<a class="card" href="'+id+'.html"><span class="number">'+String(i+1).padStart(2,'0')+'</span><h2>'+escape(p.title)+'</h2><p>'+escape(p.intro)+'</p><span class="tag">Explore collection</span></a>').join('')+'</div></section>';}
}
render().catch(error=>{document.querySelector('main').innerHTML='<h1>Unable to load this page</h1><p>Please refresh the page.</p>';console.error(error);});
