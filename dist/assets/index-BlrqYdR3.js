var f=Object.defineProperty;var k=(d,a,e)=>a in d?f(d,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):d[a]=e;var u=(d,a,e)=>k(d,typeof a!="symbol"?a+"":a,e);(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))s(t);new MutationObserver(t=>{for(const i of t)if(i.type==="childList")for(const r of i.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&s(r)}).observe(document,{childList:!0,subtree:!0});function e(t){const i={};return t.integrity&&(i.integrity=t.integrity),t.referrerPolicy&&(i.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?i.credentials="include":t.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(t){if(t.ep)return;t.ep=!0;const i=e(t);fetch(t.href,i)}})();const h=1e5,S=16,w=12;class A{constructor(){u(this,"encoder",new TextEncoder);u(this,"decoder",new TextDecoder)}isSupported(){return typeof globalThis.crypto<"u"&&typeof globalThis.crypto.subtle<"u"}async encrypt(a,e){if(this.assertSupported(),!e)throw new Error("Passphrase is required for encryption.");const s=globalThis.crypto.getRandomValues(new Uint8Array(S)),t=globalThis.crypto.getRandomValues(new Uint8Array(w)),i=await this.deriveKey(e,s,["encrypt"]),r=await globalThis.crypto.subtle.encrypt({name:"AES-GCM",iv:t},i,this.encoder.encode(a));return{algorithm:"AES-GCM",kdf:"PBKDF2-SHA256",iterations:h,salt:this.toBase64(s),iv:this.toBase64(t),ciphertext:this.toBase64(new Uint8Array(r))}}async decrypt(a,e){if(this.assertSupported(),!e)throw new Error("Passphrase is required for decryption.");const s=this.fromBase64(a.salt),t=this.fromBase64(a.iv),i=this.fromBase64(a.ciphertext),r=await this.deriveKey(e,s,["decrypt"],a.iterations),n=await globalThis.crypto.subtle.decrypt({name:"AES-GCM",iv:t},r,i);return this.decoder.decode(n)}async sha256Hex(a){this.assertSupported();const e=await globalThis.crypto.subtle.digest("SHA-256",this.encoder.encode(a));return Array.from(new Uint8Array(e)).map(s=>s.toString(16).padStart(2,"0")).join("")}async deriveKey(a,e,s,t=h){const i=await globalThis.crypto.subtle.importKey("raw",this.encoder.encode(a),"PBKDF2",!1,["deriveKey"]);return globalThis.crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:t,hash:"SHA-256"},i,{name:"AES-GCM",length:256},!1,s)}assertSupported(){if(!this.isSupported())throw new Error("Web Crypto API is not available in this environment.")}toBase64(a){let e="";for(const s of a)e+=String.fromCharCode(s);return btoa(e)}fromBase64(a){const e=atob(a),s=new ArrayBuffer(e.length),t=new Uint8Array(s);for(let i=0;i<e.length;i+=1)t[i]=e.charCodeAt(i);return t}}class ${constructor(){u(this,"routes",[]);u(this,"notFoundHandler",null);u(this,"started",!1);u(this,"onHashChange",()=>{this.dispatch()})}get(a,e){const s=this.normalizePath(a),t=[],i=s.split("/").map(r=>r.startsWith(":")&&r.length>1?(t.push(r.slice(1)),"([^/]+)"):this.escapeRegex(r)).join("/");return this.routes.push({pattern:s,regex:new RegExp(`^${i}$`),paramNames:t,handler:e}),this}notFound(a){return this.notFoundHandler=a,this}navigate(a){const s=`#${this.normalizePath(a)}`;if(window.location.hash===s){this.dispatch();return}window.location.hash=s}start(){this.started||(this.started=!0,window.addEventListener("hashchange",this.onHashChange),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{this.dispatch()},{once:!0}):this.dispatch())}destroy(){this.started&&(window.removeEventListener("hashchange",this.onHashChange),this.started=!1)}getCurrentLocation(){const a=window.location.hash.startsWith("#")?window.location.hash.slice(1):window.location.hash,[e="/",s=""]=a.split("?");return{path:this.normalizePath(e),query:new URLSearchParams(s)}}async dispatch(){const{path:a,query:e}=this.getCurrentLocation();for(const s of this.routes){const t=s.regex.exec(a);if(!t)continue;const i={};s.paramNames.forEach((r,n)=>{const o=t[n+1];o!==void 0&&(i[r]=decodeURIComponent(o))}),await s.handler({path:a,params:i,query:e});return}this.notFoundHandler&&await this.notFoundHandler({path:a,params:{},query:e})}normalizePath(a){const e=a.trim();if(!e||e==="/")return"/";const s=e.startsWith("/")?e:`/${e}`;return s.length>1?s.replace(/\/+$/,""):s}escapeRegex(a){return a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}}class M{constructor(a,e,s){u(this,"sqliteService");u(this,"encryptionService");u(this,"view");this.sqliteService=a,this.encryptionService=e,this.view=s}async index(){const[a,e,s]=await Promise.all([this.sqliteService.getMetadata(),this.sqliteService.getAllRecords(),this.sqliteService.getSiteInfo()]);this.view.renderLanding(a,e,s)}async guidelines(){const[a,e]=await Promise.all([this.sqliteService.getMetadata(),this.sqliteService.getGuidelines()]);this.view.renderGuidelines(a,e)}async participantForm(){const a=await this.sqliteService.getMetadata();this.view.renderParticipantForm(a,async e=>{await this.sqliteService.addParticipant(e)})}async audienceForm(){const a=await this.sqliteService.getMetadata();this.view.renderAudienceForm(a,async e=>{await this.sqliteService.addAudience(e)})}async admin(a="dashboard"){const s=new Set(["dashboard","users","site-info","term"]).has(a)?a:"dashboard",t=await this.sqliteService.getMetadata();if(!(sessionStorage.getItem("karyatech-admin-auth")==="true")){this.view.renderAdminLogin(t,async(n,o)=>n.trim()==="admin"&&o==="admin123"?(sessionStorage.setItem("karyatech-admin-auth","true"),await this.admin(s),!0):!1);return}const r=await this.sqliteService.getDatabaseState();this.view.renderAdmin(t,r,s,{onLogout:()=>{sessionStorage.removeItem("karyatech-admin-auth"),this.admin("dashboard")},onSaveSiteInfo:async n=>{await this.sqliteService.updateSiteInfo(n)},onSaveGuideline:async n=>{await this.sqliteService.saveGuideline(n),await this.admin(s)},onDeleteGuideline:async n=>{await this.sqliteService.deleteGuideline(n),await this.admin(s)},onDeleteParticipant:async n=>{await this.sqliteService.deleteParticipant(n),await this.admin(s)},onDeleteAudience:async n=>{await this.sqliteService.deleteAudience(n),await this.admin(s)},onExportEncrypted:async n=>{const o=await this.sqliteService.getDatabaseState(),l=await this.encryptionService.encrypt(JSON.stringify(o),n);return JSON.stringify(l,null,2)},onImportEncrypted:async(n,o)=>{const l=JSON.parse(n),c=await this.encryptionService.decrypt(l,o),m=JSON.parse(c);await this.sqliteService.restoreDatabaseState(m),await this.admin(s)},onExportSql:async()=>this.sqliteService.exportSqlDump(),onResetSeed:async()=>{await this.sqliteService.resetToSeed(),await this.admin(s)}})}async features(){const a=await this.sqliteService.getMetadata();this.view.renderFeatures(a)}async records(a=""){const[e,s]=await Promise.all([this.sqliteService.getMetadata(),this.sqliteService.searchRecords(a)]),t=async i=>{const r=await this.sqliteService.searchRecords(i);this.view.renderRecords(e,r,i,o=>{t(o)});const n=document.querySelector("#record-search-input");n&&(n.focus(),n.setSelectionRange(i.length,i.length))};this.view.renderRecords(e,s,a,i=>{t(i)})}async showRecord(a){const e=Number.parseInt(a,10),[s,t]=await Promise.all([this.sqliteService.getMetadata(),Number.isInteger(e)?this.sqliteService.getRecordById(e):Promise.resolve(null)]);this.view.renderRecordDetail(s,t,a)}async security(){const a=await this.sqliteService.getMetadata();this.view.renderSecurity(a,this.encryptionService.isSupported(),{onEncryptTest:async(e,s)=>{const t=await this.encryptionService.encrypt(e,s),i=await this.encryptionService.decrypt(t,s);return JSON.stringify({algorithm:t.algorithm,kdf:t.kdf,iv:t.iv,ciphertextPreview:`${t.ciphertext.slice(0,32)}...`,decryptedMatch:i===e},null,2)}})}async notFound(a){const e=await this.sqliteService.getMetadata();this.view.renderNotFound(e,a)}}function H(d,a){d.get("/",()=>a.index()),d.get("/garis-panduan",()=>a.guidelines()),d.get("/daftar-peserta",()=>a.participantForm()),d.get("/daftar-penonton",()=>a.audienceForm()),d.get("/admin",()=>a.admin("dashboard")),d.get("/admin/:section",({params:e})=>a.admin(e.section??"dashboard")),d.get("/features",()=>a.features()),d.get("/records",({query:e})=>a.records(e.get("q")??"")),d.get("/records/:id",({params:e})=>a.showRecord(e.id??"")),d.get("/security",()=>a.security()),d.notFound(({path:e})=>a.notFound(e))}const P=new Set(["active","encrypted","archived"]);function T(d){const a=[];if(typeof d!="object"||d===null)return{valid:!1,errors:["Record must be a non-null object."]};const e=d;return(typeof e.id!="number"||!Number.isInteger(e.id)||e.id<=0)&&a.push('Field "id" must be a positive integer.'),(typeof e.slug!="string"||e.slug.trim().length===0)&&a.push('Field "slug" must be a non-empty string.'),(typeof e.title!="string"||e.title.trim().length===0)&&a.push('Field "title" must be a non-empty string.'),(typeof e.category!="string"||e.category.trim().length===0)&&a.push('Field "category" must be a non-empty string.'),(typeof e.summary!="string"||e.summary.trim().length===0)&&a.push('Field "summary" must be a non-empty string.'),(typeof e.status!="string"||!P.has(e.status))&&a.push('Field "status" must be one of: active, encrypted, archived.'),(typeof e.version!="string"||e.version.trim().length===0)&&a.push('Field "version" must be a non-empty string.'),typeof e.encryptedAtRest!="boolean"&&a.push('Field "encryptedAtRest" must be a boolean.'),(typeof e.updatedAt!="string"||e.updatedAt.trim().length===0)&&a.push('Field "updatedAt" must be a non-empty ISO date string.'),(!Array.isArray(e.tags)||!e.tags.every(s=>typeof s=="string"&&s.trim().length>0))&&a.push('Field "tags" must be an array of non-empty strings.'),{valid:a.length===0,errors:a}}function L(d){return T(d).valid}const E={hero_kicker:"Pentas Vibe Coder Malaysia · Software · Hardware · IoT",hero_title:"KaryaTech Malaysia",hero_lead:"Platform dan pentas rasmi untuk pembina dan vibe coder Malaysia mempersembahkan produk sebenar — daripada aplikasi web, AI, peranti IoT hingga inovasi IT — di hadapan komuniti, rakan strategik, dan pemain industri.",event_date:"Akan Diumumkan (2026)",event_venue:"Kuala Lumpur / Hibrid",makakami_desc:"Wakil MakaKami (makakami.com.my) akan menilai dan menyenaraikan produk software tempatan yang berpotensi ke dalam direktori MakaKami untuk pendedahan pasaran yang lebih luas.",mosc_desc:"Wakil Malaysian Open Source Club (MOSC) membantu memastikan kategori lesen sumber terbuka yang tepat (MIT, Apache 2.0, GPL) serta membuka ruang sumbangan daripada komuniti pembangun.",jerung_desc:"Barisan pelabur, pemilik syarikat, dan pemain industri hadir untuk melihat demo secara langsung dan berpeluang membeli, melabur, atau mengambil alih produk anda."},q=[{id:1,badge:"Vibe Coder",title:"Kriteria Produk & Demo Pentas",summary:"Terbuka kepada produk Software, Hardware, IoT, atau projek IT yang berfungsi (MVP/Prototaip). Penggunaan AI / vibe coding dialu-alukan, namun pembina wajib memahami cara produk beroperasi. Demo langsung (5 minit + 3 minit soal jawab) diutamakan berbanding slaid semata-mata.",sort_order:1,updated_at:"2026-12-10 17:05:22"},{id:2,badge:"MakaKami & MOSC",title:"Penyenaraian Produk & Lesen Open Source",summary:"MakaKami: Produk software yang memenuhi piawaian asas boleh disenaraikan di makakami.com.my. MOSC: Projek yang ingin dibuka sebagai Open Source akan dibantu oleh wakil MOSC untuk pemilihan lesen (MIT, Apache 2.0, GPLv3) dan aliran sumbangan komuniti.",sort_order:2,updated_at:"2026-12-10 17:05:22"},{id:3,badge:"Terma & IP",title:"Hak Milik Intelek & Rundingan Jerung",summary:"100% hak milik intelek (IP) kekal milik peserta. KaryaTech bertindak sebagai pemudah cara antara peserta dan Jerung/pelabur. Produk mestilah selamat, mematuhi undang-undang Malaysia, dan tidak mengandungi perisian hasad.",sort_order:3,updated_at:"2026-12-10 17:05:22"}],C=[],I=[],_={siteInfo:E,guidelines:q,participants:C,audience:I},p="karyatech-sqlite-state-v1",x=[{id:1,slug:"makakami-invois-kilat",title:"InvoisKilat MY",category:"Software",summary:"Sistem invois & resit LHDN e-Invoice ringkas untuk peniaga mikro dan freelancer Malaysia. Dibina dalam 48 jam menggunakan AI coding.",status:"active",version:"MVP",encryptedAtRest:!1,updatedAt:"2026-12-01",tags:["makakami","saas","fintech"]},{id:2,slug:"smarttani-iot-sensor",title:"SmartTani IoT Node",category:"IoT",summary:"Peranti pemantauan kelembapan tanah dan kawalan pam fertigasi automatik berasaskan ESP32 dengan papan pemuka web masa nyata.",status:"active",version:"v1.2",encryptedAtRest:!1,updatedAt:"2026-12-03",tags:["iot","hardware","agritech"]},{id:3,slug:"mosc-lesen-checker",title:"LesenOSS Checker",category:"Open Source",summary:"Alat CLI & web untuk mengimbas repositori GitHub dan mencadangkan lesen sumber terbuka (MIT, Apache 2.0, GPLv3) bersama komuniti MOSC.",status:"active",version:"OSS",encryptedAtRest:!1,updatedAt:"2026-12-05",tags:["mosc","open-source","mit"]},{id:4,slug:"kedai-ai-chatbot",title:"KedaiBot WhatsApp AI",category:"AI & Automasi",summary:"Pembantu jualan automatik berbahasa Melayu & Manglish untuk kedai atas talian, menyokong semakan stok dan pengesahan pesanan.",status:"active",version:"Beta",encryptedAtRest:!1,updatedAt:"2026-12-07",tags:["ai","automasi","jerung-ready"]},{id:5,slug:"medik-q-queue",title:"MedikQ Klinik",category:"Software",summary:"Sistem giliran klinik komuniti tanpa aplikasi muat turun — pesakit hanya imbas QR untuk melihat nombor giliran secara langsung.",status:"active",version:"v1.0",encryptedAtRest:!1,updatedAt:"2026-12-08",tags:["healthtech","makakami","web"]},{id:6,slug:"banjir-alert-mesh",title:"BanjirAlert LoRa",category:"Hardware",summary:"Rangkaian sensor paras air LoRa berkuasa solar untuk kawasan luar bandar yang menghantar amaran awal walaupun tanpa liputan selular.",status:"active",version:"Prototaip",encryptedAtRest:!1,updatedAt:"2026-12-09",tags:["hardware","iot","komuniti"]}];class N{constructor(){u(this,"appName");u(this,"version");u(this,"dataMode");u(this,"mobileNavMode");u(this,"tagline");this.appName="KaryaTech",this.version="2026",this.dataMode=this.resolveDataMode(void 0),this.mobileNavMode=this.resolveMobileNavMode("bottom-nav"),this.tagline="Pentas Vibe Coder Malaysia — Software, Hardware, IoT & IT"}async getAllRecords(){return x.filter(L).map(a=>({...a,tags:[...a.tags]}))}async getRecordById(a){return!Number.isInteger(a)||a<=0?null:(await this.getAllRecords()).find(s=>s.id===a)??null}async searchRecords(a){const e=a.trim().toLowerCase(),s=await this.getAllRecords();return e?s.filter(t=>t.title.toLowerCase().includes(e)||t.category.toLowerCase().includes(e)||t.summary.toLowerCase().includes(e)||t.tags.some(i=>i.toLowerCase().includes(e))):s}async getMetadata(){const a=await this.getAllRecords(),e=a.filter(s=>s.encryptedAtRest).length;return{appName:this.appName,version:this.version,dataMode:this.dataMode,mobileNavMode:this.mobileNavMode,tagline:this.tagline,totalRecords:a.length,encryptedRecords:e}}async getDatabaseState(){const a=localStorage.getItem(p);if(a)try{const e=JSON.parse(a);if(e&&e.siteInfo&&Array.isArray(e.guidelines))return{siteInfo:e.siteInfo,guidelines:e.guidelines,participants:Array.isArray(e.participants)?e.participants:[],audience:Array.isArray(e.audience)?e.audience:[]}}catch{}return this.getSeedState()}async getSiteInfo(){return{...(await this.getDatabaseState()).siteInfo}}async updateSiteInfo(a){const e=await this.getDatabaseState();return e.siteInfo={...a},this.persistDatabaseState(e),e.siteInfo}async getGuidelines(){return[...(await this.getDatabaseState()).guidelines].sort((e,s)=>e.sort_order-s.sort_order||e.id-s.id)}async saveGuideline(a){const e=await this.getDatabaseState(),s=this.nowStamp();if(a.id&&a.id>0)e.guidelines=e.guidelines.map(t=>t.id===a.id?{...t,badge:a.badge,title:a.title,summary:a.summary,sort_order:a.sort_order,updated_at:s}:t);else{const t=e.guidelines.reduce((i,r)=>Math.max(i,r.id),0)+1;e.guidelines.push({id:t,badge:a.badge,title:a.title,summary:a.summary,sort_order:a.sort_order,updated_at:s})}return this.persistDatabaseState(e),this.getGuidelines()}async deleteGuideline(a){const e=await this.getDatabaseState();return e.guidelines=e.guidelines.filter(s=>s.id!==a),this.persistDatabaseState(e),this.getGuidelines()}async getParticipants(){return[...(await this.getDatabaseState()).participants].sort((e,s)=>s.id-e.id)}async addParticipant(a){const e=await this.getDatabaseState(),s=e.participants.reduce((i,r)=>Math.max(i,r.id),0)+1,t={...a,id:s,created_at:this.nowStamp()};return e.participants.unshift(t),this.persistDatabaseState(e),t}async deleteParticipant(a){const e=await this.getDatabaseState();return e.participants=e.participants.filter(s=>s.id!==a),this.persistDatabaseState(e),this.getParticipants()}async getAudience(){return[...(await this.getDatabaseState()).audience].sort((e,s)=>s.id-e.id)}async addAudience(a){const e=await this.getDatabaseState(),s=e.audience.reduce((i,r)=>Math.max(i,r.id),0)+1,t={...a,id:s,created_at:this.nowStamp()};return e.audience.unshift(t),this.persistDatabaseState(e),t}async deleteAudience(a){const e=await this.getDatabaseState();return e.audience=e.audience.filter(s=>s.id!==a),this.persistDatabaseState(e),this.getAudience()}async restoreDatabaseState(a){this.persistDatabaseState(a)}async resetToSeed(){localStorage.removeItem(p)}async exportSqlDump(){const a=await this.getDatabaseState(),e=t=>`'${t.replace(/'/g,"''")}'`,s=["-- KaryaTech SQLite3 Export",`-- Generated at ${this.nowStamp()}`,"BEGIN TRANSACTION;","DELETE FROM site_info;","DELETE FROM guidelines;","DELETE FROM participants;","DELETE FROM audience;"];for(const[t,i]of Object.entries(a.siteInfo))s.push(`INSERT INTO site_info (key, value, updated_at) VALUES (${e(t)}, ${e(String(i))}, ${e(this.nowStamp())});`);for(const t of a.guidelines)s.push(`INSERT INTO guidelines (id, badge, title, summary, sort_order, updated_at) VALUES (${t.id}, ${e(t.badge)}, ${e(t.title)}, ${e(t.summary)}, ${t.sort_order}, ${e(t.updated_at)});`);for(const t of a.participants)s.push(`INSERT INTO participants (id, full_name, email, phone, state, product_name, category, status, demo_url, summary, makakami, mosc, investor, created_at) VALUES (${t.id}, ${e(t.full_name)}, ${e(t.email)}, ${e(t.phone)}, ${e(t.state)}, ${e(t.product_name)}, ${e(t.category)}, ${e(t.status)}, ${e(t.demo_url)}, ${e(t.summary)}, ${e(t.makakami)}, ${e(t.mosc)}, ${e(t.investor)}, ${e(t.created_at)});`);for(const t of a.audience)s.push(`INSERT INTO audience (id, full_name, email, phone, background, purpose, created_at) VALUES (${t.id}, ${e(t.full_name)}, ${e(t.email)}, ${e(t.phone)}, ${e(t.background)}, ${e(t.purpose)}, ${e(t.created_at)});`);return s.push("COMMIT;"),s.join(`
`)}getSeedState(){const a=_;return{siteInfo:{...a.siteInfo},guidelines:a.guidelines.map(e=>({...e})),participants:a.participants.map(e=>({...e})),audience:a.audience.map(e=>({...e}))}}persistDatabaseState(a){localStorage.setItem(p,JSON.stringify(a))}nowStamp(){return new Date().toISOString().slice(0,19).replace("T"," ")}resolveDataMode(a){return a==="json"||a==="sqlite"?a:"sample"}resolveMobileNavMode(a){return(a==null?void 0:a.trim().toLowerCase())==="burger"?"burger":"bottom-nav"}}const D=""+new URL("laravel-hero-BCnbLCzL.jpg",import.meta.url).href,b=""+new URL("laravel-logo-iUf3RVHU.webp",import.meta.url).href,g="karyatech-theme",R=`
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M6 .278a.77.77 0 0 1 .08.858 7.2 7.2 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277q.792-.001 1.533-.16a.79.79 0 0 1 .81.316.73.73 0 0 1-.031.893A8.35 8.35 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.75.75 0 0 1 6 .278"/>
  </svg>
`,O=`
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0m0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13m8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5M3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8m10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0m-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0m9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707M4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708"/>
  </svg>
`,v=[{path:"/",label:"Utama",shortLabel:"Utama",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"/>
      </svg>
    `},{path:"/garis-panduan",label:"Garis Panduan",shortLabel:"Panduan",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>
        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
      </svg>
    `},{path:"/daftar-peserta",label:"Daftar Peserta",shortLabel:"Peserta",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/>
      </svg>
    `},{path:"/daftar-penonton",label:"Daftar Penonton",shortLabel:"Penonton",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
      </svg>
    `}],y=[{section:"dashboard",label:"Dashboard",breadcrumb:"Dashboard",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
      </svg>
    `},{section:"users",label:"Users (Pendaftaran)",breadcrumb:"Users (Register)",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
      </svg>
    `},{section:"site-info",label:"Halaman Utama",breadcrumb:"Halaman Utama (site_info)",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v4h10V2a1 1 0 0 0-1-1zm9 6H3v2h10zm0 3H3v2h10zm0 3H3v1a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1z"/>
      </svg>
    `},{section:"term",label:"Terma & Panduan",breadcrumb:"Terma & Garis Panduan",iconSvg:`
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>
        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
      </svg>
    `}];class B{constructor(a){u(this,"root");u(this,"isMobileNavOpen",!1);u(this,"isAdminSidebarCollapsed",!1);u(this,"isAdminMobileSidebarOpen",!1);u(this,"adminHandlers",null);u(this,"shellMounted",!1);u(this,"globalListenersAttached",!1);this.root=a,this.applyTheme(this.readSavedTheme(),!1)}renderLanding(a,e,s){const t=e.slice(0,3),i=`
      <section class="hero-panel">
        <div>
          <span class="hero-kicker">
            ${this.escapeHtml(s.hero_kicker)}
          </span>
          <h1 class="hero-title">
            ${this.escapeHtml(s.hero_title)}
          </h1>
          <p class="hero-lead">
            ${this.escapeHtml(s.hero_lead)}
          </p>
          <p class="page-subtitle">
            <strong>Tarikh:</strong> ${this.escapeHtml(s.event_date)} &middot;
            <strong>Lokasi:</strong> ${this.escapeHtml(s.event_venue)}
          </p>
          <div class="btn-group-row">
            <a class="btn btn-primary" href="#/daftar-peserta">Daftar Sebagai Peserta</a>
            <a class="btn btn-outline-secondary" href="#/daftar-penonton">Daftar Sebagai Penonton</a>
            <a class="btn btn-outline-secondary" href="#/garis-panduan">Terma &amp; Garis Panduan</a>
          </div>
        </div>

        <figure class="hero-media">
          <img
            class="hero-banner-img"
            src="${D}"
            alt="KaryaTech Pentas Vibe Coder Malaysia"
            width="1280"
            height="720"
          />
        </figure>
      </section>

      <section class="stats-grid" aria-label="Ringkasan Program">
        <div class="stat-card">
          <div class="stat-label">Kategori Produk</div>
          <div class="stat-value">Software / IoT / IT</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Direktori Software</div>
          <div class="stat-value">MakaKami</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Lesen Open Source</div>
          <div class="stat-value">MOSC</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pelabur &amp; Industri</div>
          <div class="stat-value">Sesi Jerung</div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>3 Pilar Rakan Strategik KaryaTech</h2>
            <p class="page-subtitle">Setiap produk yang dibentangkan mempunyai laluan jelas untuk berkembang.</p>
          </div>
        </div>
        <div class="grid-3">
          <article class="card">
            <div class="card-header">
              <span>Direktori Produk</span>
              <span class="badge badge-primary">MakaKami</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">MakaKami (makakami.com.my)</h3>
              <p class="card-text">
                ${this.escapeHtml(s.makakami_desc)}
              </p>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <span>Sumber Terbuka</span>
              <span class="badge badge-primary">MOSC</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Malaysian Open Source Club</h3>
              <p class="card-text">
                ${this.escapeHtml(s.mosc_desc)}
              </p>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <span>Pelaburan &amp; Akuisisi</span>
              <span class="badge badge-primary">Jerung</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Jerung &amp; Pemain Industri</h3>
              <p class="card-text">
                ${this.escapeHtml(s.jerung_desc)}
              </p>
            </div>
          </article>
        </div>
      </section>
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>Contoh Produk &amp; Projek Showcase</h2>
            <p class="page-subtitle">Antara produk software, hardware, dan IoT yang dibina oleh komuniti vibe coder.</p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records">Lihat Semua Produk</a>
        </div>
        <div class="grid-3">
          ${t.map(r=>this.renderRecordCard(r)).join("")}
        </div>
      </section>
    `;document.title="KaryaTech — Pentas Vibe Coder Malaysia",this.renderShell(a,"/",i)}renderGuidelines(a,e){const s=`
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h1>Terma &amp; Garis Panduan KaryaTech</h1>
            <p class="page-subtitle">
              Panduan rasmi untuk peserta (pembentang produk), rakan strategik, dan penonton.
            </p>
          </div>
          <div class="btn-group-row">
            <a class="btn btn-primary" href="#/daftar-peserta">Daftar Peserta</a>
            <a class="btn btn-outline-secondary" href="#/daftar-penonton">Daftar Penonton</a>
          </div>
        </div>

        <div class="grid-3">
          ${e.map((t,i)=>`
            <article class="card">
              <div class="card-header">
                <span>${i+1}. Garis Panduan</span>
                <span class="badge badge-primary">${this.escapeHtml(t.badge)}</span>
              </div>
              <div class="card-body">
                <h3 class="card-title">${this.escapeHtml(t.title)}</h3>
                <p class="card-text">${this.escapeHtml(t.summary)}</p>
              </div>
            </article>
          `).join("")}
        </div>
      </section>
    `;document.title="Garis Panduan — KaryaTech",this.renderShell(a,"/garis-panduan",s)}renderParticipantForm(a,e){const s=`
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h1>Borang Pendaftaran Peserta (Pembentang Produk)</h1>
            <p class="page-subtitle">
              Bentangkan produk software, hardware, IoT, atau IT anda di pentas KaryaTech.
            </p>
          </div>
        </div>

        <form id="participant-form" class="kt-form card">
          <div class="card-body">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Nama Penuh *</span>
                <input type="text" name="fullName" required placeholder="cth: Ahmad Faiz" />
              </label>
              <label class="kt-field">
                <span>Alamat E-mel *</span>
                <input type="email" name="email" required placeholder="cth: faiz@contoh.my" />
              </label>
              <label class="kt-field">
                <span>No. Telefon (WhatsApp) *</span>
                <input type="tel" name="phone" required placeholder="cth: 012-3456789" />
              </label>
              <label class="kt-field">
                <span>Negeri *</span>
                <input type="text" name="state" required placeholder="cth: Selangor / Kuala Lumpur" />
              </label>
              <label class="kt-field">
                <span>Nama Produk / Projek *</span>
                <input type="text" name="productName" required placeholder="cth: SmartTani IoT" />
              </label>
              <label class="kt-field">
                <span>Kategori Produk *</span>
                <select name="category" required>
                  <option value="">-- Pilih Kategori --</option>
                  <option value="Software">Software (Web / Mobile / SaaS)</option>
                  <option value="AI & Automasi">AI &amp; Automasi</option>
                  <option value="Hardware">Hardware</option>
                  <option value="IoT">IoT (Internet of Things)</option>
                  <option value="Lain-lain IT">Lain-lain IT</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Status Produk *</span>
                <select name="status" required>
                  <option value="MVP Berfungsi">MVP Berfungsi</option>
                  <option value="Idea / Prototaip">Idea / Prototaip</option>
                  <option value="Sudah Ada Pengguna">Sudah Ada Pengguna</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Pautan Demo / GitHub / Video</span>
                <input type="url" name="demoUrl" placeholder="https://github.com/..." />
              </label>
            </div>

            <label class="kt-field kt-field-full">
              <span>Ringkasan Produk (Masalah &amp; Penyelesaian) *</span>
              <textarea name="summary" rows="4" required placeholder="Terangkan secara ringkas apa yang produk anda lakukan..."></textarea>
            </label>

            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Senaraikan di MakaKami (makakami.com.my)? *</span>
                <select name="makakami" required>
                  <option value="Ya">Ya, berminat</option>
                  <option value="Tidak">Tidak buat masa ini</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Status Sumber Terbuka (Semakan MOSC) *</span>
                <select name="mosc" required>
                  <option value="Ya - Perlukan bimbingan lesen">Ya - Perlukan bimbingan lesen MOSC</option>
                  <option value="Ya - Sudah ada lesen">Ya - Sudah ada lesen Open Source</option>
                  <option value="Tidak - Closed Source">Tidak - Closed Source</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Terbuka kepada Tawaran Jerung / Pelabur? *</span>
                <select name="investor" required>
                  <option value="Ya">Ya, terbuka untuk pelaburan / pembelian</option>
                  <option value="Boleh bincang">Boleh bincang</option>
                  <option value="Tidak">Tidak</option>
                </select>
              </label>
            </div>

            <label class="kt-checkbox">
              <input type="checkbox" name="agreeTerms" required />
              <span>Saya bersetuju dengan <a href="#/garis-panduan">Terma &amp; Garis Panduan KaryaTech</a>.</span>
            </label>

            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Hantar Pendaftaran Peserta</button>
            </div>
            <div id="participant-form-result" class="kt-form-result" hidden></div>
          </div>
        </form>
      </section>
    `;document.title="Daftar Peserta — KaryaTech",this.renderShell(a,"/daftar-peserta",s);const t=document.querySelector("#participant-form"),i=document.querySelector("#participant-form-result");t&&i&&t.addEventListener("submit",async r=>{r.preventDefault();const n=Object.fromEntries(new FormData(t).entries()),o={full_name:String(n.fullName??""),email:String(n.email??""),phone:String(n.phone??""),state:String(n.state??""),product_name:String(n.productName??""),category:String(n.category??""),status:String(n.status??""),demo_url:String(n.demoUrl??""),summary:String(n.summary??""),makakami:String(n.makakami??""),mosc:String(n.mosc??""),investor:String(n.investor??"")};await e(o),i.hidden=!1,i.innerHTML=`
          <strong>Pendaftaran Peserta Disimpan ke Pangkalan Data!</strong>
          <p>Terima kasih <strong>${this.escapeHtml(o.full_name)}</strong>.
          Produk <strong>${this.escapeHtml(o.product_name)}</strong> telah direkodkan.</p>
        `,t.reset()})}renderAudienceForm(a,e){const s=`
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h1>Borang Pendaftaran Peminat &amp; Penonton</h1>
            <p class="page-subtitle">
              Hadiri pentas KaryaTech untuk menyaksikan demo produk tempatan, networking, dan peluang industri.
            </p>
          </div>
        </div>

        <form id="audience-form" class="kt-form card">
          <div class="card-body">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Nama Penuh *</span>
                <input type="text" name="fullName" required placeholder="cth: Nurul Aina" />
              </label>
              <label class="kt-field">
                <span>Alamat E-mel *</span>
                <input type="email" name="email" required placeholder="cth: aina@contoh.my" />
              </label>
              <label class="kt-field">
                <span>No. Telefon (WhatsApp) *</span>
                <input type="tel" name="phone" required placeholder="cth: 013-9876543" />
              </label>
              <label class="kt-field">
                <span>Latar Belakang *</span>
                <select name="background" required>
                  <option value="Peminat Teknologi">Peminat Teknologi</option>
                  <option value="Developer / Vibe Coder">Developer / Vibe Coder</option>
                  <option value="Pelajar">Pelajar</option>
                  <option value="Usahawan">Usahawan</option>
                  <option value="Pelabur / Pemain Industri">Pelabur / Pemain Industri</option>
                </select>
              </label>
              <label class="kt-field kt-field-full">
                <span>Tujuan Utama Hadir *</span>
                <select name="purpose" required>
                  <option value="Melihat demo produk">Melihat demo produk &amp; perkembangan vibe coder</option>
                  <option value="Networking">Networking bersama komuniti IT</option>
                  <option value="Mencari produk untuk dibeli/dilabur">Mencari produk untuk dibeli / dilabur</option>
                  <option value="Menyumbang kepada Open Source">Menyumbang kepada projek Open Source (MOSC)</option>
                </select>
              </label>
            </div>

            <label class="kt-checkbox">
              <input type="checkbox" name="agreeTerms" required />
              <span>Saya bersetuju menerima makluman acara dan mematuhi <a href="#/garis-panduan">Terma KaryaTech</a>.</span>
            </label>

            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Hantar Pendaftaran Penonton</button>
            </div>
            <div id="audience-form-result" class="kt-form-result" hidden></div>
          </div>
        </form>
      </section>
    `;document.title="Daftar Penonton — KaryaTech",this.renderShell(a,"/daftar-penonton",s);const t=document.querySelector("#audience-form"),i=document.querySelector("#audience-form-result");t&&i&&t.addEventListener("submit",async r=>{r.preventDefault();const n=Object.fromEntries(new FormData(t).entries()),o={full_name:String(n.fullName??""),email:String(n.email??""),phone:String(n.phone??""),background:String(n.background??""),purpose:String(n.purpose??"")};await e(o),i.hidden=!1,i.innerHTML=`
          <strong>Pendaftaran Penonton Disimpan ke Pangkalan Data!</strong>
          <p>Jumpa anda di KaryaTech, <strong>${this.escapeHtml(o.full_name)}</strong>.</p>
        `,t.reset()})}renderAdminLogin(a,e){const s=`
      <section class="section-block" style="max-width: 460px; margin: 2rem auto;">
        <article class="card">
          <div class="card-header">
            <span>Akses Terhad</span>
            <span class="badge badge-primary">Admin</span>
          </div>
          <div class="card-body">
            <h1 style="font-size: 1.5rem; margin-bottom: 0.4rem;">Log Masuk Admin KaryaTech</h1>
            <p class="page-subtitle" style="margin-bottom: 1.25rem;">
              Masukkan nama pengguna dan kata laluan admin untuk mengurus pangkalan data.
            </p>
            <form id="admin-login-form" class="kt-form">
              <label class="kt-field kt-field-full">
                <span>Nama Pengguna</span>
                <input type="text" name="username" required autocomplete="username" placeholder="admin" />
              </label>
              <label class="kt-field kt-field-full">
                <span>Kata Laluan</span>
                <input type="password" name="password" required autocomplete="current-password" placeholder="••••••••" />
              </label>
              <div id="admin-login-error" class="kt-form-result" style="border-color: rgba(239, 68, 68, 0.5); background: rgba(239, 68, 68, 0.1); margin-bottom: 1rem;" hidden></div>
              <button type="submit" class="btn btn-primary" style="width: 100%;">Log Masuk</button>
            </form>
          </div>
        </article>
      </section>
    `;document.title="Log Masuk Admin — KaryaTech",this.renderShell(a,"/admin",s);const t=document.querySelector("#admin-login-form"),i=document.querySelector("#admin-login-error");t&&i&&t.addEventListener("submit",async r=>{r.preventDefault();const n=Object.fromEntries(new FormData(t).entries());await e(String(n.username??""),String(n.password??""))||(i.hidden=!1,i.textContent="Nama pengguna atau kata laluan tidak sah.")})}renderAdmin(a,e,s,t){this.shellMounted=!1,this.adminHandlers=t;const i=y.find(o=>o.section===s)??{label:"Dashboard",breadcrumb:"Dashboard"};document.title=`${i.label} — Admin KaryaTech`,this.root.querySelector("#admin-layout")||(this.root.innerHTML=`
        <div class="na-shell" id="admin-layout">
          <header class="na-header" id="admin-header">
            <div class="na-header-left">
              <a class="na-brand" href="#/admin/dashboard">
                <span class="brand-logo-wrap">
                  <img
                    class="brand-logo"
                    src="${b}"
                    alt=""
                    width="1118"
                    height="790"
                  />
                </span>
                <span class="na-brand-text">${this.escapeHtml(a.appName)}</span>
                <span class="na-brand-badge">Admin</span>
              </a>
              <button
                id="na-sidebar-toggle"
                class="na-icon-btn"
                type="button"
                aria-label="Toggle sidebar"
                title="Toggle sidebar"
              >
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
                </svg>
              </button>
            </div>

            <div class="na-header-right">
              <a class="btn btn-outline-secondary btn-sm na-hide-xs" href="#/">Laman Utama</a>
              <button
                id="na-theme-toggle"
                class="theme-toggle"
                type="button"
                aria-label="Switch to dark mode"
                title="Switch to dark mode"
                aria-pressed="false"
              ></button>
              <button id="admin-logout-btn" type="button" class="btn btn-outline-secondary btn-sm">Log Keluar</button>
            </div>
          </header>

          <div class="na-backdrop" id="na-backdrop"></div>

          <aside class="na-sidebar" id="admin-sidebar" aria-label="Navigasi Admin">
            <div class="na-sidebar-heading">Menu Utama</div>
            <ul class="na-sidebar-nav">
              ${y.map(o=>`
                <li>
                  <a
                    class="na-nav-link"
                    data-admin-section="${o.section}"
                    href="#/admin/${o.section}"
                  >
                    ${o.iconSvg}
                    <span>${this.escapeHtml(o.label)}</span>
                  </a>
                </li>
              `).join("")}
            </ul>

            <div class="na-sidebar-heading">Sistem &amp; Pautan</div>
            <ul class="na-sidebar-nav">
              <li>
                <a class="na-nav-link" href="#/">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"/>
                  </svg>
                  <span>Lihat Laman Utama</span>
                </a>
              </li>
              <li>
                <button id="admin-reset-seed" type="button" class="na-nav-link na-nav-btn">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
                    <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
                  </svg>
                  <span>Reset Ke Seed SQLite</span>
                </button>
              </li>
              <li>
                <button id="admin-sidebar-logout" type="button" class="na-nav-link na-nav-btn na-nav-danger">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z"/>
                    <path fill-rule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>
                  </svg>
                  <span>Log Keluar</span>
                </button>
              </li>
            </ul>
          </aside>

          <main class="na-main" id="admin-main">
            <div class="na-page-content" id="admin-page-content"></div>
            <footer class="na-footer">
              <span>&copy; ${this.escapeHtml(a.appName)} Admin &middot; Panel Pengurusan</span>
              <span>AES-GCM &amp; SQLite3</span>
            </footer>
          </main>
        </div>
      `,this.bindAdminShellEvents(),this.syncThemeToggleButton()),this.syncAdminSidebarState(),this.root.querySelectorAll(".na-nav-link[data-admin-section]").forEach(o=>{const l=o.dataset.adminSection===s;o.classList.toggle("active",l),l?o.setAttribute("aria-current","page"):o.removeAttribute("aria-current")});const r=this.root.querySelector("#admin-page-content");if(!r)return;const n=`
      <div class="na-pagetitle">
        <h1>${this.escapeHtml(i.label)}</h1>
        <nav aria-label="breadcrumb">
          <ol class="na-breadcrumb">
            <li class="na-breadcrumb-item"><a href="#/admin/dashboard">Admin</a></li>
            <li class="na-breadcrumb-item active">${this.escapeHtml(i.breadcrumb)}</li>
          </ol>
        </nav>
      </div>
    `;switch(s){case"users":r.innerHTML=n+this.buildAdminUsersHtml(e),this.bindAdminUsersEvents(t);break;case"site-info":r.innerHTML=n+this.buildAdminSiteInfoHtml(e),this.bindAdminSiteInfoEvents(t);break;case"term":r.innerHTML=n+this.buildAdminTermHtml(e),this.bindAdminTermEvents(e,t);break;case"dashboard":default:r.innerHTML=n+this.buildAdminDashboardHtml(e),this.bindAdminDashboardEvents(t);break}}bindAdminShellEvents(){var r,n,o;const a=this.root.querySelector("#admin-layout"),e=this.root.querySelector("#na-sidebar-toggle"),s=this.root.querySelector("#na-backdrop"),t=this.root.querySelector("#na-theme-toggle");t==null||t.addEventListener("click",()=>{const l=this.getCurrentTheme()==="dark"?"light":"dark";this.applyTheme(l,!0)}),e==null||e.addEventListener("click",()=>{window.innerWidth<992?this.isAdminMobileSidebarOpen=!this.isAdminMobileSidebarOpen:this.isAdminSidebarCollapsed=!this.isAdminSidebarCollapsed,this.syncAdminSidebarState()}),s==null||s.addEventListener("click",()=>{this.isAdminMobileSidebarOpen=!1,this.syncAdminSidebarState()}),a==null||a.querySelectorAll(".na-nav-link").forEach(l=>{l.addEventListener("click",()=>{window.innerWidth<992&&this.isAdminMobileSidebarOpen&&(this.isAdminMobileSidebarOpen=!1,this.syncAdminSidebarState())})}),(r=this.root.querySelector("#admin-reset-seed"))==null||r.addEventListener("click",()=>{var l;(l=this.adminHandlers)==null||l.onResetSeed()});const i=()=>{var l;(l=this.adminHandlers)==null||l.onLogout()};(n=this.root.querySelector("#admin-logout-btn"))==null||n.addEventListener("click",i),(o=this.root.querySelector("#admin-sidebar-logout"))==null||o.addEventListener("click",i)}syncAdminSidebarState(){const a=this.root.querySelector("#admin-layout");a&&(a.classList.toggle("is-sidebar-collapsed",this.isAdminSidebarCollapsed),a.classList.toggle("is-mobile-open",this.isAdminMobileSidebarOpen))}buildAdminDashboardHtml(a){const e=a.participants.slice(0,5),s=a.audience.slice(0,5);return`
      <section class="na-stat-grid" aria-label="Statistik Admin">
        <a class="na-stat-card na-stat-link" href="#/admin/users">
          <div class="na-stat-icon na-icon-primary">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Peserta Produk <span>| Berdaftar</span></div>
            <div class="na-stat-value">${a.participants.length}</div>
          </div>
        </a>

        <a class="na-stat-card na-stat-link" href="#/admin/users">
          <div class="na-stat-icon na-icon-success">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Peminat &amp; Penonton <span>| Hadir</span></div>
            <div class="na-stat-value">${a.audience.length}</div>
          </div>
        </a>

        <a class="na-stat-card na-stat-link" href="#/admin/term">
          <div class="na-stat-icon na-icon-warning">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>
              <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Terma &amp; Panduan <span>| Aktif</span></div>
            <div class="na-stat-value">${a.guidelines.length}</div>
          </div>
        </a>

        <a class="na-stat-card na-stat-link" href="#/admin/site-info">
          <div class="na-stat-icon na-icon-info">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Enkripsi Browser <span>| Keselamatan</span></div>
            <div class="na-stat-value">AES-GCM</div>
          </div>
        </a>
      </section>

      <div class="na-grid-2">
        <article class="card na-card">
          <div class="card-header">
            <span>Peserta Produk Terkini</span>
            <a class="btn btn-outline-secondary btn-sm" href="#/admin/users">Lihat Semua</a>
          </div>
          <div class="card-body">
            ${e.length===0?'<p class="card-text">Belum ada pendaftaran peserta buat masa ini.</p>':`
              <div class="kt-table-wrap">
                <table class="kt-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Produk</th>
                      <th>Negeri</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${e.map(t=>`
                      <tr>
                        <td><strong>${this.escapeHtml(t.full_name)}</strong></td>
                        <td>${this.escapeHtml(t.product_name)} <small class="na-muted">(${this.escapeHtml(t.category)})</small></td>
                        <td><span class="badge badge-primary">${this.escapeHtml(t.state)}</span></td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </article>

        <article class="card na-card">
          <div class="card-header">
            <span>Penonton Terkini</span>
            <a class="btn btn-outline-secondary btn-sm" href="#/admin/users">Lihat Semua</a>
          </div>
          <div class="card-body">
            ${s.length===0?'<p class="card-text">Belum ada pendaftaran penonton buat masa ini.</p>':`
              <div class="kt-table-wrap">
                <table class="kt-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Latar Belakang</th>
                      <th>Tujuan</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${s.map(t=>`
                      <tr>
                        <td><strong>${this.escapeHtml(t.full_name)}</strong></td>
                        <td>${this.escapeHtml(t.background)}</td>
                        <td><small>${this.escapeHtml(t.purpose)}</small></td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </article>
      </div>

      <article class="card na-card">
        <div class="card-header">
          <span>Sandaran Encrypted (AES-GCM) &amp; Eksport SQLite3</span>
          <span class="badge badge-primary">Zero Secrets</span>
        </div>
        <div class="card-body">
          <div class="kt-form-grid">
            <label class="kt-field">
              <span>Kata Laluan Enkripsi / Dekripsi (Passphrase)</span>
              <input type="password" id="admin-crypto-pass" placeholder="Masukkan kata laluan rahsia anda" />
            </label>
          </div>
          <div class="btn-group-row" style="margin-bottom: 1rem;">
            <button type="button" id="admin-export-enc" class="btn btn-primary">Eksport Sandaran Encrypted (AES-GCM)</button>
            <button type="button" id="admin-export-sql" class="btn btn-outline-secondary">Eksport SQL Dump (.sql)</button>
            <button type="button" id="admin-import-enc" class="btn btn-outline-secondary">Pulihkan Dari Sandaran Encrypted</button>
          </div>
          <label class="kt-field kt-field-full">
            <span>Output / Input Sandaran Encrypted atau SQL</span>
            <textarea id="admin-crypto-output" rows="5" placeholder="Hasil eksport encrypted JSON atau SQL akan muncul di sini. Tampal payload encrypted di sini untuk memulihkan data..."></textarea>
          </label>
          <div id="admin-crypto-status" class="kt-form-result" hidden></div>
        </div>
      </article>
    `}bindAdminDashboardEvents(a){var r,n,o;const e=document.querySelector("#admin-crypto-pass"),s=document.querySelector("#admin-crypto-output"),t=document.querySelector("#admin-crypto-status"),i=l=>{t&&(t.hidden=!1,t.textContent=l)};(r=document.querySelector("#admin-export-enc"))==null||r.addEventListener("click",async()=>{const l=(e==null?void 0:e.value)??"";if(!l){i("Sila masukkan kata laluan enkripsi terlebih dahulu.");return}try{const c=await a.onExportEncrypted(l);s&&(s.value=c),i("Sandaran AES-GCM berjaya dijana! Simpan teks ini dengan selamat.")}catch(c){i(`Ralat enkripsi: ${c instanceof Error?c.message:"Gagal"}`)}}),(n=document.querySelector("#admin-import-enc"))==null||n.addEventListener("click",async()=>{const l=(e==null?void 0:e.value)??"",c=(s==null?void 0:s.value.trim())??"";if(!l||!c){i("Sila masukkan kata laluan dan tampal payload encrypted JSON.");return}try{await a.onImportEncrypted(c,l),i("Data berjaya didekripsi dan dipulihkan!")}catch{i("Gagal mendekripsi: kata laluan salah atau format payload tidak sah.")}}),(o=document.querySelector("#admin-export-sql"))==null||o.addEventListener("click",async()=>{const l=await a.onExportSql();s&&(s.value=l),i("SQLite3 SQL dump berjaya dijana untuk database/karyatech.sqlite.")})}buildAdminUsersHtml(a){return`
      <article class="card na-card">
        <div class="card-body na-filter-bar">
          <div class="na-tab-pills" role="tablist" aria-label="Penapis Jenis Pengguna">
            <button type="button" class="na-tab-pill active" data-user-tab="all">
              Semua (${a.participants.length+a.audience.length})
            </button>
            <button type="button" class="na-tab-pill" data-user-tab="participants">
              Peserta Produk (${a.participants.length})
            </button>
            <button type="button" class="na-tab-pill" data-user-tab="audience">
              Penonton (${a.audience.length})
            </button>
          </div>
          <div class="na-search-box">
            <input
              type="search"
              id="admin-users-search"
              placeholder="Cari nama, emel, produk atau negeri..."
              aria-label="Cari pendaftaran pengguna"
            />
          </div>
        </div>
      </article>

      <article class="card na-card" id="na-users-participants-card">
        <div class="card-header">
          <span>Senarai Pendaftaran Peserta (Pembentang Produk)</span>
          <span class="badge badge-primary">${a.participants.length} Rekod</span>
        </div>
        <div class="card-body">
          ${a.participants.length===0?'<p class="card-text">Belum ada pendaftaran peserta buat masa ini.</p>':`
            <div class="kt-table-wrap">
              <table class="kt-table" id="na-participants-table">
                <thead>
                  <tr>
                    <th>Nama &amp; Kontak</th>
                    <th>Produk &amp; Kategori</th>
                    <th>Laluan (MakaKami / MOSC / Jerung)</th>
                    <th>Tarikh</th>
                    <th>Tindakan</th>
                  </tr>
                </thead>
                <tbody>
                  ${a.participants.map(e=>`
                    <tr data-search="${this.escapeHtml(`${e.full_name} ${e.email} ${e.phone} ${e.state} ${e.product_name} ${e.category}`.toLowerCase())}">
                      <td>
                        <strong>${this.escapeHtml(e.full_name)}</strong><br />
                        <small>${this.escapeHtml(e.email)} &middot; ${this.escapeHtml(e.phone)} (${this.escapeHtml(e.state)})</small>
                      </td>
                      <td>
                        <strong>${this.escapeHtml(e.product_name)}</strong> (${this.escapeHtml(e.category)})<br />
                        <small>${this.escapeHtml(e.status)}${e.demo_url?` &middot; <a href="${this.escapeHtml(e.demo_url)}" target="_blank" rel="noopener">Demo</a>`:""}</small><br />
                        <small>${this.escapeHtml(e.summary)}</small>
                      </td>
                      <td>
                        <small>MakaKami: <strong>${this.escapeHtml(e.makakami)}</strong></small><br />
                        <small>MOSC: <strong>${this.escapeHtml(e.mosc)}</strong></small><br />
                        <small>Jerung: <strong>${this.escapeHtml(e.investor)}</strong></small>
                      </td>
                      <td><small>${this.escapeHtml(e.created_at)}</small></td>
                      <td>
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-del-participant" data-id="${e.id}">Padam</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </article>

      <article class="card na-card" id="na-users-audience-card">
        <div class="card-header">
          <span>Senarai Pendaftaran Peminat &amp; Penonton</span>
          <span class="badge badge-primary">${a.audience.length} Rekod</span>
        </div>
        <div class="card-body">
          ${a.audience.length===0?'<p class="card-text">Belum ada pendaftaran penonton buat masa ini.</p>':`
            <div class="kt-table-wrap">
              <table class="kt-table" id="na-audience-table">
                <thead>
                  <tr>
                    <th>Nama &amp; Kontak</th>
                    <th>Latar Belakang</th>
                    <th>Tujuan Hadir</th>
                    <th>Tarikh</th>
                    <th>Tindakan</th>
                  </tr>
                </thead>
                <tbody>
                  ${a.audience.map(e=>`
                    <tr data-search="${this.escapeHtml(`${e.full_name} ${e.email} ${e.phone} ${e.background} ${e.purpose}`.toLowerCase())}">
                      <td>
                        <strong>${this.escapeHtml(e.full_name)}</strong><br />
                        <small>${this.escapeHtml(e.email)} &middot; ${this.escapeHtml(e.phone)}</small>
                      </td>
                      <td>${this.escapeHtml(e.background)}</td>
                      <td>${this.escapeHtml(e.purpose)}</td>
                      <td><small>${this.escapeHtml(e.created_at)}</small></td>
                      <td>
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-del-audience" data-id="${e.id}">Padam</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </article>
    `}bindAdminUsersEvents(a){document.querySelectorAll(".kt-del-participant").forEach(i=>{i.addEventListener("click",()=>{const r=Number(i.dataset.id);r>0&&a.onDeleteParticipant(r)})}),document.querySelectorAll(".kt-del-audience").forEach(i=>{i.addEventListener("click",()=>{const r=Number(i.dataset.id);r>0&&a.onDeleteAudience(r)})});const e=document.querySelector("#na-users-participants-card"),s=document.querySelector("#na-users-audience-card");document.querySelectorAll(".na-tab-pill").forEach(i=>{i.addEventListener("click",()=>{document.querySelectorAll(".na-tab-pill").forEach(n=>{n.classList.toggle("active",n===i)});const r=i.dataset.userTab;e&&(e.hidden=r==="audience"),s&&(s.hidden=r==="participants")})});const t=document.querySelector("#admin-users-search");t==null||t.addEventListener("input",()=>{const i=t.value.trim().toLowerCase();document.querySelectorAll("#na-participants-table tbody tr, #na-audience-table tbody tr").forEach(r=>{const n=r.dataset.search??"";r.hidden=i.length>0&&!n.includes(i)})})}buildAdminSiteInfoHtml(a){return`
      <article class="card na-card">
        <div class="card-header">
          <span>Sunting Info Halaman Utama (site_info)</span>
          <span class="badge badge-primary">Live Edit</span>
        </div>
        <div class="card-body">
          <form id="admin-siteinfo-form" class="kt-form">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Hero Kicker</span>
                <input type="text" name="hero_kicker" required value="${this.escapeHtml(a.siteInfo.hero_kicker)}" />
              </label>
              <label class="kt-field">
                <span>Tajuk Hero</span>
                <input type="text" name="hero_title" required value="${this.escapeHtml(a.siteInfo.hero_title)}" />
              </label>
              <label class="kt-field">
                <span>Tarikh Acara</span>
                <input type="text" name="event_date" required value="${this.escapeHtml(a.siteInfo.event_date)}" />
              </label>
              <label class="kt-field">
                <span>Lokasi Acara</span>
                <input type="text" name="event_venue" required value="${this.escapeHtml(a.siteInfo.event_venue)}" />
              </label>
            </div>
            <label class="kt-field kt-field-full">
              <span>Penerangan Hero</span>
              <textarea name="hero_lead" rows="3" required>${this.escapeHtml(a.siteInfo.hero_lead)}</textarea>
            </label>
            <label class="kt-field kt-field-full">
              <span>Penerangan MakaKami</span>
              <textarea name="makakami_desc" rows="2" required>${this.escapeHtml(a.siteInfo.makakami_desc)}</textarea>
            </label>
            <label class="kt-field kt-field-full">
              <span>Penerangan MOSC</span>
              <textarea name="mosc_desc" rows="2" required>${this.escapeHtml(a.siteInfo.mosc_desc)}</textarea>
            </label>
            <label class="kt-field kt-field-full">
              <span>Penerangan Jerung / Pelabur</span>
              <textarea name="jerung_desc" rows="2" required>${this.escapeHtml(a.siteInfo.jerung_desc)}</textarea>
            </label>
            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Simpan Info Halaman</button>
              <a class="btn btn-outline-secondary" href="#/">Pratonton Halaman Utama</a>
            </div>
            <div id="admin-siteinfo-result" class="kt-form-result" hidden></div>
          </form>
        </div>
      </article>
    `}bindAdminSiteInfoEvents(a){const e=document.querySelector("#admin-siteinfo-form"),s=document.querySelector("#admin-siteinfo-result");e&&s&&e.addEventListener("submit",async t=>{t.preventDefault();const i=Object.fromEntries(new FormData(e).entries());await a.onSaveSiteInfo({hero_kicker:String(i.hero_kicker??""),hero_title:String(i.hero_title??""),hero_lead:String(i.hero_lead??""),event_date:String(i.event_date??""),event_venue:String(i.event_venue??""),makakami_desc:String(i.makakami_desc??""),mosc_desc:String(i.mosc_desc??""),jerung_desc:String(i.jerung_desc??"")}),s.hidden=!1,s.textContent="Info halaman utama berjaya disimpan!"})}buildAdminTermHtml(a){return`
      <article class="card na-card">
        <div class="card-header">
          <span>Senarai Terma &amp; Garis Panduan (guidelines)</span>
          <span class="badge badge-primary">${a.guidelines.length} Item</span>
        </div>
        <div class="card-body">
          <div class="kt-table-wrap">
            <table class="kt-table">
              <thead>
                <tr>
                  <th>Susunan</th>
                  <th>Lencana</th>
                  <th>Tajuk</th>
                  <th>Ringkasan</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                ${a.guidelines.map(e=>`
                  <tr>
                    <td>${e.sort_order}</td>
                    <td><span class="badge badge-primary">${this.escapeHtml(e.badge)}</span></td>
                    <td><strong>${this.escapeHtml(e.title)}</strong></td>
                    <td><small>${this.escapeHtml(e.summary)}</small></td>
                    <td>
                      <button type="button" class="btn btn-outline-secondary btn-sm kt-edit-guideline" data-id="${e.id}">Edit</button>
                      <button type="button" class="btn btn-outline-secondary btn-sm kt-del-guideline" data-id="${e.id}">Padam</button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </article>

      <article class="card na-card">
        <div class="card-header">
          <span id="admin-guideline-form-title">Tambah Terma / Garis Panduan Baru</span>
          <span class="badge badge-primary">guidelines</span>
        </div>
        <div class="card-body">
          <form id="admin-guideline-form" class="kt-form">
            <input type="hidden" name="id" value="" />
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Lencana (Badge) *</span>
                <input type="text" name="badge" required placeholder="cth: Vibe Coder" />
              </label>
              <label class="kt-field">
                <span>Tajuk Garis Panduan *</span>
                <input type="text" name="title" required placeholder="cth: Kriteria Demo" />
              </label>
              <label class="kt-field">
                <span>Susunan (Sort Order) *</span>
                <input type="number" name="sort_order" required value="${a.guidelines.length+1}" min="1" />
              </label>
            </div>
            <label class="kt-field kt-field-full">
              <span>Kandungan Garis Panduan *</span>
              <textarea name="summary" rows="3" required placeholder="Tulis penerangan garis panduan..."></textarea>
            </label>
            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Simpan / Tambah Garis Panduan</button>
              <button type="button" id="admin-guideline-clear" class="btn btn-outline-secondary">Kosongkan Borang</button>
            </div>
          </form>
        </div>
      </article>
    `}bindAdminTermEvents(a,e){const s=document.querySelector("#admin-guideline-form"),t=document.querySelector("#admin-guideline-clear"),i=document.querySelector("#admin-guideline-form-title");s&&(document.querySelectorAll(".kt-edit-guideline").forEach(r=>{r.addEventListener("click",()=>{const n=Number(r.dataset.id),o=a.guidelines.find(l=>l.id===n);o&&(s.elements.namedItem("id").value=String(o.id),s.elements.namedItem("badge").value=o.badge,s.elements.namedItem("title").value=o.title,s.elements.namedItem("sort_order").value=String(o.sort_order),s.elements.namedItem("summary").value=o.summary,i&&(i.textContent=`Sunting Terma / Garis Panduan #${o.id}`),s.scrollIntoView({behavior:"smooth"}))})}),document.querySelectorAll(".kt-del-guideline").forEach(r=>{r.addEventListener("click",()=>{const n=Number(r.dataset.id);n>0&&e.onDeleteGuideline(n)})}),t==null||t.addEventListener("click",()=>{s.elements.namedItem("id").value="",s.reset(),i&&(i.textContent="Tambah Terma / Garis Panduan Baru")}),s.addEventListener("submit",async r=>{r.preventDefault();const n=Object.fromEntries(new FormData(s).entries()),o=Number(n.id);await e.onSaveGuideline({id:Number.isInteger(o)&&o>0?o:void 0,badge:String(n.badge??""),title:String(n.title??""),summary:String(n.summary??""),sort_order:Number(n.sort_order??1)||1})}))}renderFeatures(a){const e=[{layer:"Routing",file:"src/core/Router.ts + src/routes/web.ts",desc:"Maps hash URLs and dynamic parameters (:id) to controller actions with 404 fallback."},{layer:"Controller",file:"src/controllers/HomeController.ts",desc:"Orchestrates async data fetching from SqliteService and delegates rendering to HomeView."},{layer:"Model",file:"src/models/RecordModel.ts",desc:"Defines strict TypeScript interfaces (RecordItem, AppMetadata) and runtime schema validators."},{layer:"Service",file:"src/services/SqliteService.ts",desc:"Abstracts data access in sample/json/sqlite modes using Promise-based APIs."},{layer:"Cryptography",file:"src/core/EncryptionService.ts",desc:"Provides browser Web Crypto API (AES-GCM + PBKDF2) utilities with zero embedded keys."},{layer:"View",file:"src/views/HomeView.ts",desc:"Renders responsive HTML templates with strict HTML escaping on all dynamic values."}],s=`
      <div class="page-header">
        <div>
          <h1>Laravel-GIT ${this.escapeHtml(a.version)} Architecture</h1>
          <p class="page-subtitle">Modular TypeScript layers modeled after Laravel's MVC workflow.</p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="grid-2">
        ${e.map(t=>`
          <article class="card">
            <div class="card-header">
              <span class="badge badge-primary">${this.escapeHtml(t.layer)}</span>
              <code>${this.escapeHtml(t.file)}</code>
            </div>
            <div class="card-body">
              <h2 class="card-title">${this.escapeHtml(t.layer)} Layer</h2>
              <p class="card-text">${this.escapeHtml(t.desc)}</p>
            </div>
          </article>
        `).join("")}
      </div>
    `;this.renderShell(a,"/features",s)}renderRecords(a,e,s,t){const i=`
      <div class="page-header">
        <div>
          <h1>Sample Records Explorer</h1>
          <p class="page-subtitle">
            Showing ${e.length} of ${a.totalRecords} validated records in
            <code>${this.escapeHtml(a.dataMode)}</code> mode.
          </p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="toolbar">
        <input
          id="record-search-input"
          class="form-control"
          type="search"
          placeholder="Filter by title, category, or tag..."
          value="${this.escapeHtml(s)}"
          aria-label="Filter sample records"
        />
      </div>

      ${e.length===0?`<div class="alert alert-warning">No sample records matched "<strong>${this.escapeHtml(s)}</strong>".</div>`:`<div class="grid-3">${e.map(n=>this.renderRecordCard(n)).join("")}</div>`}
    `;this.renderShell(a,"/records",i);const r=this.root.querySelector("#record-search-input");r&&r.addEventListener("input",()=>{t(r.value)})}renderRecordDetail(a,e,s){const t=e?`
      <nav aria-label="Breadcrumb">
        <ol class="breadcrumb">
          <li><a href="#/">Home</a></li>
          <li aria-hidden="true">/</li>
          <li><a href="#/records">Sample Records</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Record #${e.id}</li>
        </ol>
      </nav>

      <div class="page-header">
        <div>
          <h1>${this.escapeHtml(e.title)}</h1>
          <p class="page-subtitle">Record #${e.id} &middot; Slug: <code>${this.escapeHtml(e.slug)}</code></p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/records">Back to Records</a>
      </div>

      <article class="card">
        <div class="card-header">
          <span class="badge ${e.status==="encrypted"?"badge-warning":"badge-success"}">
            ${this.escapeHtml(e.status)}
          </span>
          <span>${this.escapeHtml(e.category)}</span>
        </div>
        <div class="card-body">
          <p>${this.escapeHtml(e.summary)}</p>
          <dl class="meta-grid">
            <div class="meta-item">
              <dt>Version</dt>
              <dd>${this.escapeHtml(e.version)}</dd>
            </div>
            <div class="meta-item">
              <dt>Updated</dt>
              <dd>${this.escapeHtml(e.updatedAt)}</dd>
            </div>
            <div class="meta-item">
              <dt>Encrypted at Rest</dt>
              <dd>${e.encryptedAtRest?"Yes (CI Runner)":"No"}</dd>
            </div>
            <div class="meta-item">
              <dt>Slug</dt>
              <dd><code>${this.escapeHtml(e.slug)}</code></dd>
            </div>
          </dl>
        </div>
        <div class="card-footer">
          <div class="tag-list">
            ${e.tags.map(i=>`<span class="tag">#${this.escapeHtml(i)}</span>`).join("")}
          </div>
        </div>
      </article>
    `:`
      <div class="alert alert-warning">
        Record <strong>#${this.escapeHtml(s)}</strong> was not found.
        <div style="margin-top: 0.75rem;">
          <a class="btn btn-outline-secondary btn-sm" href="#/records">Return to Records</a>
        </div>
      </div>
    `;this.renderShell(a,"/records",t)}renderSecurity(a,e,s){const t=`
      <div class="page-header">
        <div>
          <h1>Security &amp; Encrypted SQLite3 Boundary</h1>
          <p class="page-subtitle">Strict separation between GitHub Actions Secrets and public GitHub Pages assets.</p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="grid-2 section-block">
        <article class="card">
          <div class="card-header">
            <span class="badge badge-warning">CI/CD Runner Only</span>
            <span>.github/workflows/deploy.yml</span>
          </div>
          <div class="card-body">
            <h2 class="card-title">GitHub Actions Encryption</h2>
            <p class="card-text">
              During deployment, <code>.github/workflows/deploy.yml</code> encrypts any
              <code>.sqlite</code> artifact using a configured <code>GitHub Actions Secret</code>.
              The key never enters source files or the public <code>dist/</code> folder.
            </p>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <span class="badge badge-success">Web Crypto API</span>
            <span>${e?"Supported":"Unavailable"}</span>
          </div>
          <div class="card-body">
            <h2 class="card-title">Client-Side AES-GCM Sandbox</h2>
            <p class="card-text">
              <code>EncryptionService.ts</code> supports runtime PBKDF2-SHA256 + AES-GCM operations
              in the browser using only user-supplied passphrases.
            </p>
          </div>
        </article>
      </div>

      <section class="section-block">
        <article class="card">
          <div class="card-header">
            <span>Local Web Crypto AES-GCM Verification</span>
            <span>Zero Stored Keys</span>
          </div>
          <div class="card-body">
            <p class="card-text" style="margin-bottom: 1rem;">
              Test client-side encryption locally without storing any key in code.
            </p>
            <form id="crypto-demo-form">
              <div class="form-group">
                <label class="form-label" for="crypto-plaintext">Plaintext payload</label>
                <input
                  id="crypto-plaintext"
                  class="form-control"
                  type="text"
                  value="Laravel-GIT 2027 Sample Payload"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="crypto-passphrase">Temporary passphrase</label>
                <input
                  id="crypto-passphrase"
                  class="form-control"
                  type="password"
                  placeholder="Enter a temporary passphrase..."
                  required
                />
              </div>
              <div class="form-group">
                <button class="btn btn-primary" type="submit">Encrypt &amp; Verify Roundtrip</button>
              </div>
            </form>
            <div class="code-panel" style="margin-top: 1rem;">
              <div class="code-panel-header">
                <span>Verification Output</span>
                <span>AES-GCM</span>
              </div>
              <pre id="crypto-output">Waiting for test input...</pre>
            </div>
          </div>
        </article>
      </section>
    `;this.renderShell(a,"/security",t);const i=this.root.querySelector("#crypto-demo-form"),r=this.root.querySelector("#crypto-plaintext"),n=this.root.querySelector("#crypto-passphrase"),o=this.root.querySelector("#crypto-output");i&&r&&n&&o&&i.addEventListener("submit",async l=>{l.preventDefault(),o.textContent="Running AES-GCM roundtrip...";try{const c=await s.onEncryptTest(r.value,n.value);o.textContent=c}catch(c){o.textContent=c instanceof Error?c.message:"Encryption check failed."}})}renderNotFound(a,e){const s=`
      <div class="alert alert-danger">
        <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">404 &mdash; Route Not Found</h1>
        <p>No route registered for <code>#${this.escapeHtml(e)}</code>.</p>
        <a class="btn btn-primary btn-sm" href="#/">Kembali ke ${this.escapeHtml(a.appName)} ${this.escapeHtml(a.version)}</a>
      </div>
    `;this.renderShell(a,"",s)}renderRecordCard(a){return`
      <article class="card">
        <div class="card-header">
          <span class="badge ${a.status==="encrypted"?"badge-warning":"badge-success"}">${this.escapeHtml(a.status)}</span>
          <span>${this.escapeHtml(a.category)}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">
            <a href="#/records/${a.id}">${this.escapeHtml(a.title)}</a>
          </h3>
          <p class="card-text">${this.escapeHtml(a.summary)}</p>
        </div>
        <div class="card-footer">
          <div class="tag-list">
            ${a.tags.map(s=>`<span class="tag">#${this.escapeHtml(s)}</span>`).join("")}
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records/${a.id}">Details</a>
        </div>
      </article>
    `}renderShell(a,e,s){document.documentElement.setAttribute("data-mobile-nav",a.mobileNavMode),(!this.shellMounted||!this.root.querySelector("#page-content"))&&(this.root.innerHTML=`
        <header class="site-navbar">
          <nav class="container navbar-inner" aria-label="Primary navigation">
            <a class="navbar-brand" href="#/">
              <span class="brand-logo-wrap">
                <img
                  class="brand-logo"
                  src="${b}"
                  alt=""
                  width="1118"
                  height="790"
                />
              </span>
              <span id="brand-name">${this.escapeHtml(a.appName)}</span>
              <span class="brand-version" id="brand-version">${this.escapeHtml(a.version)}</span>
            </a>

            <div class="navbar-controls">
              <button
                id="theme-toggle"
                class="theme-toggle"
                type="button"
                aria-label="Switch to dark mode"
                title="Switch to dark mode"
                aria-pressed="false"
              ></button>
              <button
                id="nav-toggler"
                class="navbar-toggler"
                type="button"
                aria-controls="primary-nav-collapse"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span class="burger-icon" aria-hidden="true">
                  <span class="burger-line"></span>
                  <span class="burger-line"></span>
                  <span class="burger-line"></span>
                </span>
              </button>
            </div>

            <div id="primary-nav-collapse" class="navbar-collapse">
              <div class="navbar-collapse-inner">
                <ul class="navbar-nav">
                  ${v.map(c=>`
                    <li class="nav-item">
                      <a
                        class="nav-link"
                        data-route="${this.escapeHtml(c.path)}"
                        href="#${c.path}"
                      >${this.escapeHtml(c.label)}</a>
                    </li>
                  `).join("")}
                </ul>
              </div>
            </div>
          </nav>
        </header>

        <main class="site-main">
          <div class="container" id="page-content"></div>
        </main>

        <footer class="site-footer">
          <div class="container footer-inner">
            <span id="footer-brand">${this.escapeHtml(a.appName)} ${this.escapeHtml(a.version)} &middot; Pentas Vibe Coder Malaysia</span>
            <span id="footer-meta">Rakan Strategik: MakaKami &middot; MOSC &middot; Pemain Industri</span>
          </div>
        </footer>

        <nav class="bottom-nav-bar" aria-label="Bottom navigation">
          <ul class="bottom-nav-list">
            ${v.map(c=>`
              <li>
                <a
                  class="bottom-nav-link"
                  data-route="${this.escapeHtml(c.path)}"
                  href="#${c.path}"
                >
                  ${c.iconSvg}
                  <span class="bottom-nav-label">${this.escapeHtml(c.shortLabel)}</span>
                </a>
              </li>
            `).join("")}
          </ul>
        </nav>
      `,this.shellMounted=!0,this.bindShellEvents(),this.syncThemeToggleButton());const t=this.root.querySelector("#page-content");t&&(t.innerHTML=s);const i=this.root.querySelector("#brand-name"),r=this.root.querySelector("#brand-version"),n=this.root.querySelector("#footer-brand"),o=this.root.querySelector("#footer-meta");i&&(i.textContent=a.appName),r&&(r.textContent=a.version),n&&(n.textContent=`${a.appName} ${a.version} · Static Serverless MVC`),o&&(o.textContent=`Data Mode: ${a.dataMode} · Zero Hardcoded Secrets`),this.root.querySelectorAll(".nav-link, .bottom-nav-link").forEach(c=>{(c.dataset.route??"")===e?(c.classList.add("active"),c.setAttribute("aria-current","page")):(c.classList.remove("active"),c.removeAttribute("aria-current"))}),this.setMobileNavOpen(!1)}bindShellEvents(){const a=this.root.querySelector("#theme-toggle");a&&a.addEventListener("click",()=>{const t=this.getCurrentTheme()==="dark"?"light":"dark";this.applyTheme(t,!0)});const e=this.root.querySelector("#nav-toggler");e&&e.addEventListener("click",()=>{this.setMobileNavOpen(!this.isMobileNavOpen)}),this.root.querySelectorAll(".nav-link").forEach(t=>{t.addEventListener("click",()=>{this.setMobileNavOpen(!1)})}),this.globalListenersAttached||(this.globalListenersAttached=!0,document.addEventListener("keydown",t=>{var i;t.key==="Escape"&&this.isMobileNavOpen&&(this.setMobileNavOpen(!1),(i=this.root.querySelector("#nav-toggler"))==null||i.focus())}),document.addEventListener("click",t=>{if(!this.isMobileNavOpen)return;const i=this.root.querySelector(".site-navbar");i&&t.target instanceof Node&&!i.contains(t.target)&&this.setMobileNavOpen(!1)}),window.addEventListener("resize",()=>{window.innerWidth>=768&&this.isMobileNavOpen&&this.setMobileNavOpen(!1)}))}setMobileNavOpen(a){this.isMobileNavOpen=a;const e=this.root.querySelector("#primary-nav-collapse"),s=this.root.querySelector("#nav-toggler");e&&e.classList.toggle("is-open",a),s&&s.setAttribute("aria-expanded",a?"true":"false")}readSavedTheme(){try{return localStorage.getItem(g)==="dark"?"dark":"light"}catch{return"light"}}getCurrentTheme(){return document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light"}applyTheme(a,e){document.documentElement.setAttribute("data-theme",a);const s=document.querySelector('meta[name="theme-color"]');if(s&&s.setAttribute("content",a==="dark"?"#212529":"#f8f9fa"),e)try{localStorage.setItem(g,a)}catch{}this.syncThemeToggleButton()}syncThemeToggleButton(){const a=this.root.querySelectorAll("#theme-toggle, #na-theme-toggle");if(a.length===0)return;const e=this.getCurrentTheme()==="dark",s=e?"Switch to light mode":"Switch to dark mode";a.forEach(t=>{t.innerHTML=e?O:R,t.setAttribute("aria-label",s),t.setAttribute("title",s),t.setAttribute("aria-pressed",e?"true":"false")})}escapeHtml(a){return a.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}}function K(){!("serviceWorker"in navigator)||window.location.protocol!=="https:"&&window.location.protocol!=="http:"||window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})})}function V(){const d=document.getElementById("app");if(!d)throw new Error("Root element #app was not found in index.html.");const a=new $,e=new N,s=new A,t=new B(d),i=new M(e,s,t);H(a,i),a.start(),K()}V();
