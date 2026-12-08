'use strict';
const get=(obj,path)=>path.split('.').reduce((value,key)=>value?.[key],obj);
function assetPath(value){try{const url=new URL(value,location.href);if(url.pathname==='/_next/image'){const original=url.searchParams.get('url');return original?decodeURIComponent(original):url.pathname;}return decodeURIComponent(url.pathname);}catch{return value;}}
function applyText(content){
  const replacements=new Map([
    ['Make A Brighter Future For Your Child',content.home.headline],
    ['Choosing the right school for your child is one of the most important decisions you will make as a parent.',content.home.intro],
    ['St.Francis, The Best School For Your Child.',content.home.secondarySlides?.[0]?.headline],
    ['St. Francis School stands out as a beacon of excellence in education, nurturing young minds with a perfect blend of academic rigor, holistic development, and strong values.',content.home.secondarySlides?.[0]?.intro],
    ['School Facilities',content.home.facilitiesHeading],
    ['School Vehicle',content.home.facilities?.[0]?.title],
    ['Transportation specifically designated for the safe and efficient commuting of students,staff, and sometimes other school-related personnel.',content.home.facilities?.[0]?.description],
    ['Playground',content.home.facilities?.[1]?.title],
    ['Offering students a dedicated space for outdoor activities, recreation, and physical development.',content.home.facilities?.[1]?.description],
    ['Extracurricular Activities',content.home.facilities?.[2]?.title],
    ['Essential aspect of school life, complementing academic learning by fostering holistic development.',content.home.facilities?.[2]?.description],
    ['Positive Learning',content.home.facilities?.[3]?.title],
    ['Environment where students can thrive academically, emotionally, and socially.',content.home.facilities?.[3]?.description],
    ['Learn More About Our Work And Our Cultural Activities',content.home.aboutHeading],
    ['At our school, we believe education goes beyond textbooks and classrooms. It encompasses real-world experiences, creativity, and cultural awareness.',content.home.aboutText],
    ['We nurture students into well-rounded individuals by combining academics with creativity, Our programs are designed to celebrate individuality while fostering teamwork and collaboration,Cultural activities serve as a platform for students to discover their passions and talents.',content.home.aboutMoreText],
    ['Become A Teacher',content.home.teacherHeading],
    ['At our school, we are committed to providing a nurturing and dynamic environment for educators who share a passion for teaching and personal growth.',content.home.teacherText],
    ['School Classes',content.home.classesHeading],
    ['At our school, we offer a well-structured curriculum that caters to the holistic development of students. Our classes are designed to foster curiosity, creativity, and a love for learning, ensuring that every student reaches their full potential.',content.home.classesText],
    ['Make Appointment',content.home.appointmentHeading],
    ['Founder Voice',content.home.founderVoiceHeading],
    ['At the heart of our school is the vision and dedication of our founder. A passionate educator and visionary leader, established this institution with the mission of providing quality education that nurtures young minds and empowers them to excel in every aspect of life.',content.home.founderVoiceText],
    ['Parents Say!',content.home.testimonialsHeading],
    ['We value the trust and support of parents, as their feedback reflects the impact of our educational efforts. Here are some heartfelt testimonials from parents who have experienced the growth and success of their children in our school:',content.home.testimonialsText],
    ['Our Vision',content.about.visionHeading],
    ['Our Mission',content.about.missionHeading],
    ['Contact Us',content.contact.pageHeading],
    ['Get In Touch',content.contact.heading],
    ['We’d love to hear from you! Feel free to reach out for inquiries, collaborations, or support.',content.contact.text],
    ['St. Francis School Shiva Colony Basti UP',content.contact.address],
    ['St. Francis school Shiva colony Basti UP',content.school.address],
    ['+91 8167006253',content.school.phone],
    ['info@stfrancisbasti.com',content.school.email]
  ]);
  for(let i=0;i<content.classes.length;i++)replacements.set(['Art & Drawing','Color Management','Athletic & Dance','Language & Speaking','Religion & History','General Knowledge'][i],content.classes[i]?.title);
  const teamNames=['Sanu Antony','Susmita Sanu'];const teamRoles=['Founder','Director'];for(let i=0;i<(content.team||[]).length;i++){replacements.set(teamNames[i],content.team[i].name);replacements.set(teamRoles[i],content.team[i].role);}
  const quotes=[
    'With my experience an excellent school in basti, excellent academic and extra curricular activities, most important well oriented and good discipline.',
    'St francis school has given my Son a great scope to grow. I am delighted to see the transformation in my child since joining school. We r very happy and saticefied.',
    'St francis school teaching staff is approachable, skilled, and dedicated. They make learning engaging and create a bond with students that fosters confidence and growth.',
    'St. Francis School is excellent in all areas, spacially providing numerous opportunities for children. Very well-planned and organized academic programs. Great effort by all teachers. I am very grateful to all teachers, co-ordinators, and the principal. My child is being prepared very well. I feel that my decision to send my child to "St. Francis School" was correct. Keep it up! I wish "St. Francis School " all the best for its future endeavors.',
    'The education process of the school is practical and completely based on kinesthetic way of learning.The child in very initial phase of education is growing in multiple fields of life...(education,music,social behaviour and expressing self)',
    'I would like to take this privilege to congratulate the management of the school for its endless efforts. We are really feeling proud for dedicated teachers, a nurturing environment, engaging curriculum, excellent academic progress, fun extracurricular activities, strong focus on character development, and a sense of community where child feels happy and supported to learn and grow. I am very grateful to acknowledge that my child is being groomed very well.',
    'I wanted to take a moment to express my heartfelt appreciation for the wonderful work the St. Francis School is doing. The dedication, guidance, and support have helped my child grow and thrive in a nurturing environment. Thank you for all that you do!',
    'St. Francis School, Basti, is excelling in all fields, especially in providing extensive exposure to children. The academic program is very well-planned and organized. I truly appreciate the hard work and dedication of all the teachers, and I am especially grateful to Susmita Ma\'am (Principal). My children are being groomed exceptionally well, and I feel confident that sending my child to St. Francis School was the right decision. Keep up the great work! Wishing St. Francis School continued success and growth.',
    'My child has grown tremendously, not just academically but also socially and emotionally.The school\'s emphasis on holistic education is remarkable.',
    'St Francis School emphasizes on a multidimensional development where not only academic development but also physical, mental, social and character development is emphasized.I am very impressed with the education here and my child\'s multi-faceted talent has developed, for which I thank the Principal and the Manager of the school.'
  ];
  const testimonialNames=['Dr. Richa Ojha','Dr. Anand Kumar Mishra','Sonu Yadav','Yashoda Singh','Profession Trainer','S.N.Singh','Anurag Mishra','Gaurav Sethi','Manoj Tyagi','Subhavan Verma'];const testimonialRoles=['','(medical superintendent) CHC Rudhauli & CHC Gaur','Govt. Teacher','Sub Inspector','(marketing and music )','Retd. AGM, Baroda U.P. Bank','Assistant General Manager, Vodafone Idea Limited','Area Manager Bharti Airtel Ltd','Software Engineer','Govt teacher'];
  for(let i=0;i<Math.min(quotes.length,content.testimonials?.length||0);i++){replacements.set(quotes[i],content.testimonials[i].quote);replacements.set(testimonialNames[i],content.testimonials[i].name);if(testimonialRoles[i])replacements.set(testimonialRoles[i],content.testimonials[i].role);}
  replacements.set('Sanu Antony',content.team?.[0]?.name||content.about.founderName);replacements.set('Founder',content.team?.[0]?.role||content.about.founderRole);
  for(let i=0;i<(content.about.visionItems||[]).length;i++)replacements.set(['Intellectually Informed, Academic excellence, Competence, Relevance, Critical thinking etc.','Trained in creativity (perfecting various skill.)','Culturally upright (Pursuit of virtues like love, hard work, truthfulness, optimisim, respect for nature and fellow human beings.)','Physical and Social Growth.','Emotionally Balaced.'][i],content.about.visionItems[i]);
  for(let i=0;i<(content.about.missionItems||[]).length;i++)replacements.set(['Good Citizen of India (Votaries of National Integration.)','Dynamic Agents of Social Changes (Catalysts of Social Transformation.)','Ambassadors of Universal Brotherhood'][i],content.about.missionItems[i]);
  const normalized=new Map([...replacements].map(([source,target])=>[String(source).trim().replace(/\s+/g,' '),target]));
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){if(node.parentElement?.closest('script,style,noscript'))continue;const normalizedText=node.nodeValue.trim().replace(/\s+/g,' ');if(normalized.has(normalizedText)){const leading=node.nodeValue.match(/^\s*/)?.[0]||'';const trailing=node.nodeValue.match(/\s*$/)?.[0]||'';node.nodeValue=leading+String(normalized.get(normalizedText)??normalizedText)+trailing;}}
}
function addAdminLoginLink(){const nav=document.querySelector('.navbar-nav');if(!nav||document.querySelector('[data-admin-login]'))return;const link=document.createElement('a');link.className='nav-item nav-link admin-login-link';link.href='/admin';link.setAttribute('aria-label','Login');link.setAttribute('data-admin-login','');link.innerHTML='<svg class="login-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg><span>Login</span>';const headerNav=document.querySelector('.navbar-collapse');const join=headerNav&&[...headerNav.querySelectorAll('a')].find(item=>item.textContent.trim()==='Join Us');const contact=[...nav.querySelectorAll('a')].find(item=>item.textContent.trim()==='Contact Us'||item.textContent.trim()==='Contact');if(join)join.after(link);else if(contact)contact.after(link);else nav.append(link);}
function bindResponsiveMenu(){const menu=document.querySelector('.navbar-collapse');const toggle=document.querySelector('.navbar-toggler');if(!menu||!toggle)return;let state=document.getElementById('mobile-nav-toggle');if(state&&state.nextElementSibling===toggle)return;if(state)state.remove();state=document.createElement('input');state.type='checkbox';state.id='mobile-nav-toggle';state.className='mobile-nav-state';state.setAttribute('aria-label','Toggle navigation');state.setAttribute('aria-controls',menu.id||'navbarCollapse');state.checked=menu.classList.contains('show');const label=document.createElement('label');label.className=toggle.className;label.htmlFor=state.id;label.setAttribute('aria-hidden','true');label.innerHTML=toggle.innerHTML;toggle.replaceWith(state,label);}
function applyImages(content){
  const mapping=new Map();const pair=(source,target)=>{if(source&&target)mapping.set(assetPath(source),target);};
  pair('/assets/logo.png',content.school.logo);pair('/assets/img/carousel-2.jpg',content.home.heroImage);pair('/assets/img/banner-2027-28-final.png',content.home.secondarySlides?.[0]?.image);pair('/assets/img/carousel-1.jpg',content.home.secondarySlides?.[1]?.image);pair('/assets/img/about-1.jpg',content.home.aboutImage);pair('/assets/img/call-to-action.jpg',content.home.teacherImage);pair('/assets/img/Sanu_Sir.jpg',content.about.founderImage);
  const classSources=['/assets/img/classes-1.jpg','/assets/img/classes-2.jpg','/assets/img/classes-3.jpg','/assets/img/classes-4.jpg','/assets/img/classes-5.jpg','/assets/img/classes-6.jpg'];for(let i=0;i<(content.classes||[]).length;i++)pair(content.classes[i].sourceImage||classSources[i],content.classes[i].image);
  for(const item of content.gallery||[]){const galleryImage=item.image||'';const refreshed=assetPath(galleryImage).startsWith('/assets/gallery/')?`${galleryImage}${galleryImage.includes('?')?'&':'?'}v=2`:galleryImage;pair(item.sourceImage||galleryImage,refreshed);}
  const teamSources=['/assets/img/team-1.jpg','/assets/img/team-2.jpg','/assets/img/team-3.jpg'];for(let i=0;i<(content.team||[]).length;i++)pair(content.team[i].sourceImage||teamSources[i],content.team[i].image);
  const testimonialSources=Array.from({length:10},(_,i)=>`/assets/testimonials/t-person-${i+1}.jpg`);for(let i=0;i<(content.testimonials||[]).length;i++)pair(content.testimonials[i].sourceImage||testimonialSources[i],content.testimonials[i].image);
  const rewrite=value=>{const key=assetPath(value);return mapping.has(key)?mapping.get(key):value;};
  document.querySelectorAll('img[src],source[src],img[srcset],source[srcset]').forEach(el=>{if(el.hasAttribute('src')){const current=el.getAttribute('src');const next=rewrite(current);if(next!==current)el.setAttribute('src',next);}if(el.hasAttribute('srcset')){const value=el.getAttribute('srcset');const next=value.split(',').map(part=>{const bits=part.trim().split(/\s+/);if(bits[0])bits[0]=rewrite(bits[0]);return bits.join(' ');}).join(', ');if(next!==value)el.setAttribute('srcset',next);}});
  document.querySelectorAll('[style*="url("]').forEach(el=>{const current=el.getAttribute('style');const next=current.replace(/url\((['"]?)(.*?)\1\)/g,(all,q,path)=>`url(${q}${rewrite(path)}${q})`);if(next!==current)el.setAttribute('style',next);});
  document.querySelectorAll('img[alt^="Gallery "]').forEach((img,index)=>{img.loading='eager';img.decoding='async';img.fetchPriority=index<6?'auto':'low';});
  document.querySelectorAll('a[href^="mailto:"],a[href^="tel:"]').forEach(a=>{if(a.href.startsWith('mailto:'))a.href=`mailto:${content.school.email}`;if(a.href.startsWith('tel:'))a.href=`tel:${content.school.phone}`;});
  document.title=content.school.name||document.title;
}
bindResponsiveMenu();
addAdminLoginLink();
document.addEventListener('click',event=>{const link=event.target.closest('.navbar-collapse a');if(!link)return;const state=document.getElementById('mobile-nav-toggle');if(state)state.checked=false;});
const adminNavObserver=new MutationObserver(()=>{bindResponsiveMenu();addAdminLoginLink();});
adminNavObserver.observe(document.body,{childList:true,subtree:true});
fetch('/api/content',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(content=>{if(content){applyText(content);applyImages(content);}}).catch(()=>{});
