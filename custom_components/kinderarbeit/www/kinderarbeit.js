var ce=globalThis,de=ce.ShadowRoot&&(ce.ShadyCSS===void 0||ce.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Le=Symbol(),at=new WeakMap,J=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==Le)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(de&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=at.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&at.set(e,i))}return i}toString(){return this.cssText}},rt=o=>new J(typeof o=="string"?o:o+"",void 0,Le),N=(o,...i)=>{let e=o.length===1?o[0]:i.reduce((t,n,s)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+o[s+1],o[0]);return new J(e,o,Le)},lt=(o,i)=>{if(de)o.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),n=ce.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,o.appendChild(t)}},He=de?o=>o:o=>o instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return rt(e)})(o):o;var{is:ei,defineProperty:ti,getOwnPropertyDescriptor:ii,getOwnPropertyNames:ni,getOwnPropertySymbols:oi,getPrototypeOf:si}=Object,he=globalThis,ct=he.trustedTypes,ai=ct?ct.emptyScript:"",ri=he.reactiveElementPolyfillSupport,Q=(o,i)=>o,Ie={toAttribute(o,i){switch(i){case Boolean:o=o?ai:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,i){let e=o;switch(i){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},ht=(o,i)=>!ei(o,i),dt={attribute:!0,type:String,converter:Ie,reflect:!1,useDefault:!1,hasChanged:ht};Symbol.metadata??=Symbol("metadata"),he.litPropertyMetadata??=new WeakMap;var S=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=dt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(i,t,e);n!==void 0&&ti(this.prototype,i,n)}}static getPropertyDescriptor(i,e,t){let{get:n,set:s}=ii(this.prototype,i)??{get(){return this[e]},set(a){this[e]=a}};return{get:n,set(a){let r=n?.call(this);s?.call(this,a),this.requestUpdate(i,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??dt}static _$Ei(){if(this.hasOwnProperty(Q("elementProperties")))return;let i=si(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(Q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Q("properties"))){let e=this.properties,t=[...ni(e),...oi(e)];for(let n of t)this.createProperty(n,e[n])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let n of t)e.unshift(He(n))}else i!==void 0&&e.push(He(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return lt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,t);if(n!==void 0&&t.reflect===!0){let s=(t.converter?.toAttribute!==void 0?t.converter:Ie).toAttribute(e,t.type);this._$Em=i,s==null?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(i,e){let t=this.constructor,n=t._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let s=t.getPropertyOptions(n),a=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Ie;this._$Em=n;let r=a.fromAttribute(e,s.type);this[n]=r??this._$Ej?.get(n)??r,this._$Em=null}}requestUpdate(i,e,t,n=!1,s){if(i!==void 0){let a=this.constructor;if(n===!1&&(s=this[i]),t??=a.getPropertyOptions(i),!((t.hasChanged??ht)(s,e)||t.useDefault&&t.reflect&&s===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:n,wrapped:s},a){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??e??this[i]),s!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,s]of this._$Ep)this[n]=s;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,s]of t){let{wrapped:a}=s,r=this[n];a!==!0||this._$AL.has(n)||r===void 0||this.C(n,void 0,s,r)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};S.elementStyles=[],S.shadowRootOptions={mode:"open"},S[Q("elementProperties")]=new Map,S[Q("finalized")]=new Map,ri?.({ReactiveElement:S}),(he.reactiveElementVersions??=[]).push("2.1.2");var Ue=globalThis,pt=o=>o,pe=Ue.trustedTypes,ut=pe?pe.createPolicy("lit-html",{createHTML:o=>o}):void 0,Ke="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,qe="?"+E,li=`<${qe}>`,j=document,ee=()=>j.createComment(""),te=o=>o===null||typeof o!="object"&&typeof o!="function",We=Array.isArray,vt=o=>We(o)||typeof o?.[Symbol.iterator]=="function",Fe=`[ 	
\f\r]`,X=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,mt=/-->/g,_t=/>/g,O=RegExp(`>|${Fe}(?:([^\\s"'>=/]+)(${Fe}*=${Fe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,ft=/"/g,xt=/^(?:script|style|textarea|title)$/i,Ge=o=>(i,...e)=>({_$litType$:o,strings:i,values:e}),l=Ge(1),Bi=Ge(2),Ni=Ge(3),b=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),bt=new WeakMap,V=j.createTreeWalker(j,129);function yt(o,i){if(!We(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return ut!==void 0?ut.createHTML(i):i}var $t=(o,i)=>{let e=o.length-1,t=[],n,s=i===2?"<svg>":i===3?"<math>":"",a=X;for(let r=0;r<e;r++){let c=o[r],h,m,p=-1,_=0;for(;_<c.length&&(a.lastIndex=_,m=a.exec(c),m!==null);)_=a.lastIndex,a===X?m[1]==="!--"?a=mt:m[1]!==void 0?a=_t:m[2]!==void 0?(xt.test(m[2])&&(n=RegExp("</"+m[2],"g")),a=O):m[3]!==void 0&&(a=O):a===O?m[0]===">"?(a=n??X,p=-1):m[1]===void 0?p=-2:(p=a.lastIndex-m[2].length,h=m[1],a=m[3]===void 0?O:m[3]==='"'?ft:gt):a===ft||a===gt?a=O:a===mt||a===_t?a=X:(a=O,n=void 0);let g=a===O&&o[r+1].startsWith("/>")?" ":"";s+=a===X?c+li:p>=0?(t.push(h),c.slice(0,p)+Ke+c.slice(p)+E+g):c+E+(p===-2?r:g)}return[yt(o,s+(o[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},ie=class o{constructor({strings:i,_$litType$:e},t){let n;this.parts=[];let s=0,a=0,r=i.length-1,c=this.parts,[h,m]=$t(i,e);if(this.el=o.createElement(h,t),V.currentNode=this.el.content,e===2||e===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(n=V.nextNode())!==null&&c.length<r;){if(n.nodeType===1){if(n.hasAttributes())for(let p of n.getAttributeNames())if(p.endsWith(Ke)){let _=m[a++],g=n.getAttribute(p).split(E),u=/([.?@])?(.*)/.exec(_);c.push({type:1,index:s,name:u[2],strings:g,ctor:u[1]==="."?me:u[1]==="?"?_e:u[1]==="@"?ge:H}),n.removeAttribute(p)}else p.startsWith(E)&&(c.push({type:6,index:s}),n.removeAttribute(p));if(xt.test(n.tagName)){let p=n.textContent.split(E),_=p.length-1;if(_>0){n.textContent=pe?pe.emptyScript:"";for(let g=0;g<_;g++)n.append(p[g],ee()),V.nextNode(),c.push({type:2,index:++s});n.append(p[_],ee())}}}else if(n.nodeType===8)if(n.data===qe)c.push({type:2,index:s});else{let p=-1;for(;(p=n.data.indexOf(E,p+1))!==-1;)c.push({type:7,index:s}),p+=E.length-1}s++}}static createElement(i,e){let t=j.createElement("template");return t.innerHTML=i,t}};function L(o,i,e=o,t){if(i===b)return i;let n=t!==void 0?e._$Co?.[t]:e._$Cl,s=te(i)?void 0:i._$litDirective$;return n?.constructor!==s&&(n?._$AO?.(!1),s===void 0?n=void 0:(n=new s(o),n._$AT(o,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(i=L(o,n._$AS(o,i.values),n,t)),i}var ue=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,n=(i?.creationScope??j).importNode(e,!0);V.currentNode=n;let s=V.nextNode(),a=0,r=0,c=t[0];for(;c!==void 0;){if(a===c.index){let h;c.type===2?h=new K(s,s.nextSibling,this,i):c.type===1?h=new c.ctor(s,c.name,c.strings,this,i):c.type===6&&(h=new fe(s,this,i)),this._$AV.push(h),c=t[++r]}a!==c?.index&&(s=V.nextNode(),a++)}return V.currentNode=j,n}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},K=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,n){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=L(this,i,e),te(i)?i===d||i==null||i===""?(this._$AH!==d&&this._$AR(),this._$AH=d):i!==this._$AH&&i!==b&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):vt(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==d&&te(this._$AH)?this._$AA.nextSibling.data=i:this.T(j.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,n=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=ie.createElement(yt(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let s=new ue(n,this),a=s.u(this.options);s.p(e),this.T(a),this._$AH=s}}_$AC(i){let e=bt.get(i.strings);return e===void 0&&bt.set(i.strings,e=new ie(i)),e}k(i){We(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let s of i)n===e.length?e.push(t=new o(this.O(ee()),this.O(ee()),this,this.options)):t=e[n],t._$AI(s),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=pt(i).nextSibling;pt(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},H=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,n,s){this.type=1,this._$AH=d,this._$AN=void 0,this.element=i,this.name=e,this._$AM=n,this.options=s,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=d}_$AI(i,e=this,t,n){let s=this.strings,a=!1;if(s===void 0)i=L(this,i,e,0),a=!te(i)||i!==this._$AH&&i!==b,a&&(this._$AH=i);else{let r=i,c,h;for(i=s[0],c=0;c<s.length-1;c++)h=L(this,r[t+c],e,c),h===b&&(h=this._$AH[c]),a||=!te(h)||h!==this._$AH[c],h===d?i=d:i!==d&&(i+=(h??"")+s[c+1]),this._$AH[c]=h}a&&!n&&this.j(i)}j(i){i===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},me=class extends H{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===d?void 0:i}},_e=class extends H{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==d)}},ge=class extends H{constructor(i,e,t,n,s){super(i,e,t,n,s),this.type=5}_$AI(i,e=this){if((i=L(this,i,e,0)??d)===b)return;let t=this._$AH,n=i===d&&t!==d||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,s=i!==d&&(t===d||n);n&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},fe=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){L(this,i)}},kt={M:Ke,P:E,A:qe,C:1,L:$t,R:ue,D:vt,V:L,I:K,H,N:_e,U:ge,B:me,F:fe},ci=Ue.litHtmlPolyfillSupport;ci?.(ie,K),(Ue.litHtmlVersions??=[]).push("3.3.3");var wt=(o,i,e)=>{let t=e?.renderBefore??i,n=t._$litPart$;if(n===void 0){let s=e?.renderBefore??null;t._$litPart$=n=new K(i.insertBefore(ee(),s),s,void 0,e??{})}return n._$AI(o),n};var Ze=globalThis,y=class extends S{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=wt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return b}};y._$litElement$=!0,y.finalized=!0,Ze.litElementHydrateSupport?.({LitElement:y});var di=Ze.litElementPolyfillSupport;di?.({LitElement:y});(Ze.litElementVersions??=[]).push("4.2.2");var x={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},z=o=>(...i)=>({_$litDirective$:o,values:i}),w=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,e,t){this._$Ct=i,this._$AM=e,this._$Ci=t}_$AS(i,e){return this.update(i,e)}update(i,e){return this.render(...e)}};var{I:hi}=kt,At=o=>o;var St=o=>o.strings===void 0,Tt=()=>document.createComment(""),q=(o,i,e)=>{let t=o._$AA.parentNode,n=i===void 0?o._$AB:i._$AA;if(e===void 0){let s=t.insertBefore(Tt(),n),a=t.insertBefore(Tt(),n);e=new hi(s,a,o,o.options)}else{let s=e._$AB.nextSibling,a=e._$AM,r=a!==o;if(r){let c;e._$AQ?.(o),e._$AM=o,e._$AP!==void 0&&(c=o._$AU)!==a._$AU&&e._$AP(c)}if(s!==n||r){let c=e._$AA;for(;c!==s;){let h=At(c).nextSibling;At(t).insertBefore(c,n),c=h}}}return e},R=(o,i,e=o)=>(o._$AI(i,e),o),pi={},be=(o,i=pi)=>o._$AH=i,Et=o=>o._$AH,ve=o=>{o._$AR(),o._$AA.remove()};var Ct=(o,i,e)=>{let t=new Map;for(let n=i;n<=e;n++)t.set(o[n],n);return t},v=z(class extends w{constructor(o){if(super(o),o.type!==x.CHILD)throw Error("repeat() can only be used in text expressions")}dt(o,i,e){let t;e===void 0?e=i:i!==void 0&&(t=i);let n=[],s=[],a=0;for(let r of o)n[a]=t?t(r,a):a,s[a]=e(r,a),a++;return{values:s,keys:n}}render(o,i,e){return this.dt(o,i,e).values}update(o,[i,e,t]){let n=Et(o),{values:s,keys:a}=this.dt(i,e,t);if(!Array.isArray(n))return this.ut=a,s;let r=this.ut??=[],c=[],h,m,p=0,_=n.length-1,g=0,u=s.length-1;for(;p<=_&&g<=u;)if(n[p]===null)p++;else if(n[_]===null)_--;else if(r[p]===a[g])c[g]=R(n[p],s[g]),p++,g++;else if(r[_]===a[u])c[u]=R(n[_],s[u]),_--,u--;else if(r[p]===a[u])c[u]=R(n[p],s[u]),q(o,c[u+1],n[p]),p++,u--;else if(r[_]===a[g])c[g]=R(n[_],s[g]),q(o,n[p],n[_]),_--,g++;else if(h===void 0&&(h=Ct(a,g,u),m=Ct(r,p,_)),h.has(r[p]))if(h.has(r[_])){let f=m.get(a[g]),T=f!==void 0?n[f]:null;if(T===null){let le=q(o,n[p]);R(le,s[g]),c[g]=le}else c[g]=R(T,s[g]),q(o,n[p],T),n[f]=null;g++}else ve(n[_]),_--;else ve(n[p]),p++;for(;g<=u;){let f=q(o,c[u+1]);R(f,s[g]),c[g++]=f}for(;p<=_;){let f=n[p++];f!==null&&ve(f)}return this.ut=a,be(o,c),b}});var Pt=N`
  .tabs {
    display: flex;
    border-bottom: 1px solid var(--line);
  }
  .tabs button {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 48px;
    padding: 0 6px;
    color: var(--soft);
    font-weight: 600;
  }
  .tabs [aria-selected="true"] {
    box-shadow: inset 0 -3px var(--main);
    color: var(--text);
  }
  .tabs small {
    font-weight: 400;
  }
  .tasks > :first-child {
    border-top: 0;
  }
  button.task {
    min-height: 60px;
  }
  .task .minus .amount ha-icon {
    color: inherit;
  }
  a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
    color: var(--main);
    text-decoration: none;
  }

  form select {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: var(--back);
    color: var(--text);
    font: inherit;
    font-size: 16px;
  }
  :disabled {
    opacity: 0.5;
  }
  .photo {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .photo[aria-busy="true"] {
    opacity: 0.5;
  }
  .photo > .face {
    width: 72px;
    height: 72px;
    font-size: 32px;
  }
  .photo > .face ha-icon {
    font-size: 42px;
  }
  form label.chip {
    display: flex;
    color: var(--text);
    font-size: 16px;
    cursor: pointer;
  }
  label.chip:focus-within {
    outline: 2px solid var(--main);
  }
  form label.chip input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .colors {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .colors > * {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
  }
  .colors [aria-pressed="true"] {
    box-shadow:
      0 0 0 3px var(--back),
      0 0 0 6px var(--main);
  }
  .colors input {
    overflow: hidden;
    background: none;
    cursor: pointer;
  }
  .colors input::-webkit-color-swatch-wrapper {
    padding: 0;
  }
  .colors input::-webkit-color-swatch {
    border: 3px dashed var(--soft);
    border-radius: 50%;
  }
  .key {
    text-align: center;
    user-select: text;
  }
  .total {
    display: flex;
    justify-content: space-between;
    padding: 0 4px;
  }
`;var W=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,xe=class{constructor(i){this._host=i;i.addController(this)}_elements(){return[...this._host.renderRoot?.querySelectorAll("[data-id]")??[]]}hostUpdate(){this._before=new Map(this._elements().map(i=>[i.dataset.id,i.getBoundingClientRect()]))}hostUpdated(){let i=this._before;if(!(!i?.size||W()))for(let e of this._elements()){let t=i.get(e.dataset.id);if(!t){e.animate([{scale:.6,opacity:0},{scale:1,opacity:1}],{duration:320,easing:"cubic-bezier(.3,1.6,.5,1)"});continue}let n=e.getBoundingClientRect(),s=t.left-n.left,a=t.top-n.top;Math.abs(s)+Math.abs(a)<1||e.animate([{translate:`${s}px ${a}px`},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.3,1.4,.5,1)"})}}};var Ye=["#f7c325","#ff7b6e","#f7f1e3","#5b95f5","#4fbf80"],zt=["#f7c325","#ffe07a","#ffffff"],Rt="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",ui="M13.16,12.74L14,14H12.5C12.35,16.71 12,19.41 11.5,22.08L10.5,21.92C11,19.3 11.34,16.66 11.5,14H10L10.84,12.74C8.64,11.79 7,8.36 7,6A5,5 0 0,1 12,1A5,5 0 0,1 17,6C17,8.36 15.36,11.79 13.16,12.74Z",$=(o,i)=>o+Math.random()*(i-o),ye=(o,i)=>o[i%o.length],$e=(o,i)=>Array.from({length:o},(e,t)=>i(t)),Dt=(o,i)=>({x:o,y:i,dx:$(-7.5,7.5),dy:$(-19,-3),gravity:.5,life:95,turn:$(0,6),spin:.14});function Mt(o,i,e,t,n){let s=new Path2D(t);return $e(e,a=>({...Dt(o,i),shape:s,size:$(.8,1.8),color:ye(n,a)}))}function mi(){return[0,1,2,3].flatMap(o=>{let i=innerWidth*$(.15,.85),e=innerHeight*$(.12,.5);return $e(44,t=>{let n=t/44*2*Math.PI,s=$(3,7);return{x:i,y:e,dx:Math.cos(n)*s,dy:Math.sin(n)*s,gravity:.06,drag:.96,life:62,delay:o*13,shape:"spark",color:ye(Ye,o)}})})}function _i(){let o=new Path2D(ui);return $e(16,i=>({x:innerWidth*Math.random(),y:innerHeight+$(40,260),dx:$(-.6,.6),dy:$(-10,-6),life:190,shape:o,size:$(2.2,3.6),color:ye(Ye,i)}))}function gi(o,i,e,t){switch(o){case"none":return[];case"stars":return Mt(i,e,45,Rt,zt);case"currency":return Mt(i,e,30,t??Rt,zt.slice(0,1));case"fireworks":return mi();case"balloons":return _i();default:return $e(90,n=>({...Dt(i,e),color:ye(Ye,n)}))}}function fi(o,i){let{shape:e,size:t=1}=i;o.save(),o.translate(i.x,i.y),o.rotate(i.turn??0),o.globalAlpha=Math.min(1,i.life/25),o.fillStyle=i.color,e==="spark"?(o.beginPath(),o.arc(0,0,3.4,0,2*Math.PI),o.fill()):e?(o.scale(t,t),o.translate(-12,-12),o.fill(e)):o.fillRect(-6,-3.5,12,7),o.restore()}function ke(o,i,e){if(W())return;let t=i.getBoundingClientRect(),n=gi(o,t.x+t.width/2,t.y+t.height/2,e);if(!n.length)return;let s=document.createElement("canvas");s.width=innerWidth,s.height=innerHeight,s.style.cssText="position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999",s.popover="manual",document.body.append(s),s.showPopover?.();let a=s.getContext("2d"),r,c=h=>{let m=Math.min((h-(r??h))/16.7,3);r=h,a.clearRect(0,0,s.width,s.height);for(let p of n){if(p.delay&&p.delay>0){p.delay-=m;continue}let _=(p.drag??1)**m;p.life-=m,p.dx*=_,p.dy=p.dy*_+(p.gravity??0)*m,p.x+=p.dx*m,p.y+=p.dy*m,p.turn=(p.turn??0)+(p.spin??0)*m,p.life>0&&fi(a,p)}n=n.filter(p=>p.life>0),n.length?requestAnimationFrame(c):s.remove()};requestAnimationFrame(c)}var Je=["#10645f","#24479f","#8a3b1f","#6a2f7d","#7a2741","#3d5a1e"];function Qe(o,i){let e=0;for(let t of o)e=e*31+t.codePointAt(0)>>>0;return i[e%i.length]}function M(o){return o.color||Qe(o.id,Je)}function we(o){return[...o][0]?.toUpperCase()}function G({language:o,config:i},e,t){return new Date(e).toLocaleString(o,{...t,timeZone:i.time_zone})}function ne(o,i,e){let t={day:"numeric",month:"numeric",year:"numeric"};return G(o,i,t)===G(o,e,t)}function Xe(o,i){return G(o,i,{hour:"numeric",minute:"2-digit"})}function I(o,i){let e=Xe(o,i);return ne(o,i,new Date)?e:`${G(o,i,{day:"numeric",month:"numeric"})} ${e}`}function D(o){return o<0?`−${-o}`:String(o)}function C(o){return o>0?`+${o}`:D(o)}function Ae(o,i){customElements.get(o.type)||(customElements.define(o.type,i),(window.customCards??=[]).push(o))}function Te(o){return Object.values(o.devices??{}).filter(i=>!!i?.identifiers.some(([e,t])=>e==="kinderarbeit"&&t!==i.primary_config_entry))}async function Bt(){if(customElements.get("ha-icon-picker"))return;await(await(await window.loadCardHelpers?.())?.createCardElement({type:"button"}))?.constructor?.getConfigElement?.()}function et(o){return o&&typeof o=="object"&&"message"in o?String(o.message):String(o)}async function Se(o,i){let{translation_domain:e,translation_key:t,translation_placeholders:n}=i??{};if(e&&t&&o.loadBackendTranslation){let a=(await o.loadBackendTranslation("exceptions",e).catch(()=>{}))?.(`component.${e}.exceptions.${t}.message`,n);if(a)return a}return et(i)}function Ee(){let{style:o}=document.documentElement,i=o.overflow;return o.overflow="hidden",()=>{o.overflow=i}}function A(o,i){o.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:i},bubbles:!0,composed:!0}))}function Ce(o){return o.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("path")?.getAttribute("d")??void 0}var Pe=N`
  :host {
    --text: var(--primary-text-color, light-dark(#1c1c1c, #e4e4e4));
    --soft: var(--secondary-text-color, light-dark(#606060, #a8a8a8));
    --line: var(--divider-color, light-dark(#e0e0e0, #3a3a3a));
    --back: var(--ha-card-background, var(--card-background-color, light-dark(#fff, #1c1c1c)));
    --fill: color-mix(in srgb, var(--text) 7%, var(--back));
    --main: light-dark(#0b6e8f, #7cc7e0);
    --on-main: light-dark(#fff, #10222a);
    --good: light-dark(#257a3e, #84d39b);
    --bad: light-dark(#b3261e, #ff9e94);
    display: block;
  }
  * {
    box-sizing: border-box;
    min-width: 0;
  }
  ha-card {
    display: block;
    overflow: hidden;
    color: var(--text);
    font-size: 16px;
    line-height: 1.3;
  }
  ha-card.empty {
    padding: 24px;
  }
  ha-icon {
    --mdc-icon-size: 1em;
    display: inline-flex;
    flex: none;
    font-size: 22px;
    line-height: 1;
  }
  h2,
  h3,
  h4,
  p {
    margin: 0;
  }
  button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  button:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--main);
    outline-offset: 2px;
  }
  small {
    display: block;
    color: var(--soft);
    font-size: 14px;
  }
  b {
    font-weight: 600;
  }
  .amount {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .amount ha-icon {
    color: var(--soft);
    font-size: 17px;
  }
  .what {
    flex: 1;
    text-align: start;
    overflow-wrap: anywhere;
  }
  .face {
    display: grid;
    flex: none;
    place-items: center;
    overflow: hidden;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: oklch(from var(--kid, #6b7280) min(l, 0.5) c h);
    color: #fff;
    font-size: 19px;
    font-weight: 600;
  }
  .face img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px;
    border-bottom: 1px solid var(--line);
  }
  header ha-icon {
    color: var(--main);
    font-size: 26px;
  }
  h2 {
    font-size: 20px;
    font-weight: 600;
  }
  .count {
    min-width: 28px;
    margin-inline-start: auto;
    padding: 3px 8px;
    border-radius: 14px;
    background: var(--bad);
    color: light-dark(#fff, #33100d);
    font-weight: 600;
    text-align: center;
  }
  section {
    display: grid;
    gap: 10px;
    padding: 14px 16px;
  }
  section + section {
    border-top: 1px solid var(--line);
  }
  h3 {
    font-size: 17px;
    font-weight: 600;
  }
  h4 {
    margin-top: 4px;
    color: var(--soft);
    font-size: 14px;
    font-weight: 600;
  }
  p {
    color: var(--soft);
  }
  .calm {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .calm ha-icon {
    color: var(--good);
  }

  article {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 12px;
    background: var(--fill);
  }
  article .what {
    flex: 1 1 150px;
  }
  article b {
    font-size: 17px;
  }
  q {
    display: block;
    margin-top: 4px;
    font-style: italic;
  }
  .decide {
    display: flex;
    flex: 1 1 260px;
    flex-wrap: wrap;
    gap: 8px;
  }
  .solid,
  .yes,
  .no,
  .wide,
  .controls button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 14px;
    border-radius: 10px;
    font-weight: 600;
  }
  .solid {
    background: var(--main);
    color: var(--on-main);
  }
  .solid .amount ha-icon {
    color: inherit;
  }
  .yes {
    flex: 1 1 124px;
    padding: 0 10px;
    background: var(--good);
    color: light-dark(#fff, #0e2415);
  }
  .no {
    width: 48px;
    padding: 0;
    border: 1px solid var(--bad);
    color: var(--bad);
  }
  .wide {
    border: 1px solid var(--line);
  }
  .danger {
    color: var(--bad);
  }
  .solid.danger {
    background: var(--bad);
    color: light-dark(#fff, #33100d);
  }
  button:active {
    opacity: 0.7;
  }

  .stepper {
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: var(--back);
    box-shadow: inset 0 0 0 1px var(--line);
  }
  .stepper button {
    display: grid;
    flex: none;
    place-items: center;
    width: 40px;
    height: 48px;
  }
  .stepper input {
    width: 2.1em;
    height: 48px;
    padding: 0;
    border: 0;
    background: none;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
    appearance: textfield;
    -moz-appearance: textfield;
  }
  .stepper input::-webkit-inner-spin-button {
    display: none;
  }

  .kid {
    display: grid;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
  }
  .row b {
    font-size: 17px;
  }
  .row:disabled {
    cursor: default;
  }
  .row:disabled .chevron {
    visibility: hidden;
  }
  .fold {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 44px;
  }
  .chevron {
    color: var(--soft);
    transition: rotate 0.15s;
  }
  [aria-expanded="true"] .chevron {
    rotate: 180deg;
  }
  .balance {
    font-size: 19px;
    font-weight: 600;
  }
  .debt,
  .minus {
    color: var(--bad);
  }
  .bar {
    display: flex;
    gap: 3px;
    max-width: 260px;
    margin-top: 6px;
  }
  .bar i {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: var(--line);
  }
  .bar .done {
    background: var(--good);
  }
  .bar .missed {
    background: var(--bad);
  }
  .controls {
    display: flex;
    gap: 8px;
  }
  .controls button {
    flex: 1;
    min-height: 44px;
    background: var(--fill);
  }
  .tasks {
    display: grid;
  }
  .task {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 6px 4px;
    border-top: 1px solid var(--line);
  }
  .task > ha-icon {
    color: var(--soft);
  }
  .off .what > span {
    color: var(--soft);
  }

  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
  }
  .type {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--fill);
    color: var(--soft);
  }
  .type ha-icon {
    font-size: 18px;
  }
  .type.good {
    background: color-mix(in srgb, var(--good) 16%, var(--back));
    color: var(--good);
  }
  .type.bad {
    background: color-mix(in srgb, var(--bad) 13%, var(--back));
    color: var(--bad);
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
  }
  .facts .tag {
    margin: 0;
  }
  .actor {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .actor .face {
    width: 20px;
    height: 20px;
    font-size: 11px;
  }
  .actor ha-icon {
    font-size: 18px;
  }
  .tag {
    --tag: light-dark(#8a5300, #f2c077);
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-inline-end: 7px;
    padding: 1px 8px 1px 5px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--tag) 14%, var(--back));
    color: var(--tag);
    font-size: 13px;
    font-weight: 600;
    vertical-align: middle;
  }
  .tag ha-icon {
    font-size: 14px;
  }
  .tag.robot {
    --tag: light-dark(#2f5f8a, #9cc7ee);
  }
  .tag.mandatory {
    --tag: var(--bad);
  }
  .tag.extra {
    --tag: light-dark(#6a3d9a, #cfaef0);
  }
  .undo {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-inline-end: -8px;
    color: var(--soft);
  }

  dialog {
    overscroll-behavior: contain;
    width: min(100%, 480px);
    max-width: none;
    max-height: 92dvh;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: 18px 18px 0 0;
    background: var(--back);
    color: var(--text);
  }
  dialog::backdrop {
    background: #0009;
  }
  @media (min-width: 600px) {
    dialog {
      margin: auto;
      border-radius: 18px;
    }
  }
  form {
    display: grid;
    gap: 14px;
    padding: 16px 16px calc(16px + env(safe-area-inset-bottom, 0px));
  }
  .failure {
    color: var(--bad);
    font-weight: 600;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .top h3 {
    flex: 1;
    font-size: 20px;
    overflow-wrap: anywhere;
  }
  .top button {
    display: grid;
    flex: none;
    place-items: center;
    width: 48px;
    height: 48px;
    margin: -8px -12px -8px 0;
  }
  form label {
    display: grid;
    gap: 5px;
    color: var(--soft);
    font-size: 14px;
  }
  form label.amount {
    display: inline-flex;
    color: inherit;
  }
  input {
    color: var(--text);
    font: inherit;
  }
  form label > input:not([type="checkbox"], [type="number"]) {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
  }
  .field {
    display: grid;
    gap: 5px;
  }
  form label > input.number,
  .field > input {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .help {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -10px -8px -10px 0;
    color: var(--soft);
  }
  .help ha-icon {
    font-size: 22px;
  }
  .help[aria-expanded="true"] {
    color: var(--main);
  }
  .explain {
    padding: 12px;
    border-radius: 10px;
    background: var(--fill);
    color: var(--text);
    font-size: 15px;
    line-height: 1.45;
    white-space: pre-line;
  }
  form .check {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    color: var(--text);
    font-size: 16px;
  }
  .check input {
    width: 22px;
    height: 22px;
    margin: 0;
    accent-color: var(--main);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: end;
    gap: 12px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chips.scroll {
    overflow-y: auto;
    max-height: 158px;
  }
  .two .chip {
    flex: 1;
  }
  .chip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 48px;
    min-height: 44px;
    padding: 5px 14px;
    border-radius: 22px;
    background: var(--fill);
  }
  .chip .face {
    width: 30px;
    height: 30px;
    margin-inline-start: -8px;
    font-size: 15px;
  }
  [aria-pressed="true"] {
    background: color-mix(in srgb, var(--main) 18%, var(--back));
    box-shadow: inset 0 0 0 2px var(--main);
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
    }
  }
`;async function Nt(o,i){let e=await createImageBitmap(i,{imageOrientation:"from-image"}),t=Math.min(e.width,e.height),n=document.createElement("canvas");n.width=n.height=512;let s=n.getContext("2d");s.fillStyle="#fff",s.fillRect(0,0,512,512),s.drawImage(e,(e.width-t)/2,(e.height-t)/2,t,t,0,0,512,512),e.close();let a=await new Promise(m=>n.toBlob(m,"image/jpeg",.85)),r=new FormData;r.append("file",a,"child.jpg");let c=await o.fetchWithAuth("/api/image/upload",{method:"POST",body:r});if(!c.ok)throw new Error(c.statusText);let{id:h}=await c.json();return`/api/image/serve/${h}/512x512`}var oe,tt;async function Ot(){if(oe??=new AudioContext,await Promise.race([oe.resume(),new Promise(o=>setTimeout(o,500))]),oe.state!=="running")throw new Error(`Audio ${oe.state}`);return oe}var it=class{constructor(i){this._audio=i;this._now=i.currentTime,this._out=new DynamicsCompressorNode(i),this._out.connect(i.destination),this._noise=i.createBuffer(1,i.sampleRate*2,i.sampleRate);let e=this._noise.getChannelData(0);for(let t=0;t<e.length;t++)e[t]=Math.random()*2-1}_envelope(i,e,t,n){let s=this._audio.createGain();return s.gain.setValueAtTime(1e-4,i),s.gain.exponentialRampToValueAtTime(e,i+t),s.gain.exponentialRampToValueAtTime(1e-4,i+t+n),s.connect(this._out),s}tone(i,e,t,{type:n="triangle",volume:s=.3,attack:a=.01,to:r}={}){let c=this._now+e,h=this._audio.createOscillator();h.type=n,h.frequency.setValueAtTime(i,c),r&&h.frequency.exponentialRampToValueAtTime(r,c+t),h.connect(this._envelope(c,s,a,t)),h.start(c),h.stop(c+a+t+.05)}noise(i,e,{frequency:t,q:n=.8,volume:s=.5,filter:a="bandpass",to:r}){let c=this._now+i,h=new AudioBufferSourceNode(this._audio,{buffer:this._noise}),m=this._audio.createBiquadFilter();m.type=a,m.Q.value=n,m.frequency.setValueAtTime(t,c),r&&m.frequency.exponentialRampToValueAtTime(r,c+e),h.connect(m).connect(this._envelope(c,s,.002,e)),h.start(c,Math.random()),h.stop(c+e+.05)}bell(i,e,t=.7,n=.2){[1,2.76,5.4].forEach((s,a)=>this.tone(i*s,e,t/(a+1),{type:"sine",volume:n/(a*2+1)}))}brass(i,e,t){for(let n of i)this.tone(n,e,t,{type:"sawtooth",volume:.09,attack:.025}),this.tone(n*1.004,e,t,{type:"square",volume:.04,attack:.025})}claps(i,e){for(let t=0;t<i;t++){let n=Math.random()**.8*e;this.noise(n,.03+Math.random()*.03,{frequency:900+Math.random()*1300,q:1.4,volume:.5*(1-n/(e*1.2))})}}},ze={cannon:{done:o=>{o.noise(0,.16,{frequency:900,to:200,volume:1.4,q:.5}),o.tone(260,0,.14,{type:"sine",volume:.9,to:60,attack:.002});for(let i=0;i<14;i++)o.bell(1300+Math.random()*2200,.12+i*.055+Math.random()*.03,.35,.09)},small:o=>{o.noise(0,.07,{frequency:1400,to:500,volume:.8}),[1568,2093,2637].forEach((i,e)=>o.bell(i,.06+e*.06,.3,.1))}},fanfare:{done:o=>{for(let i of[0,.15,.3])o.brass([392,523],i,.12);o.brass([523,659,784],.45,.75),o.noise(.45,.6,{frequency:7e3,filter:"highpass",volume:.12})},small:o=>{o.brass([392,523],0,.1),o.brass([523,659],.13,.3)}},level_up:{done:o=>[523,659,784,1047,784,1047,1319].forEach((i,e)=>o.tone(i,e*.075,e===6?.4:.09,{type:"square",volume:.22,attack:.004})),small:o=>[988,1319].forEach((i,e)=>o.tone(i,e*.08,e?.3:.08,{type:"square",volume:.2,attack:.004}))},cash_register:{done:o=>{o.noise(0,.05,{frequency:2500,volume:.8}),o.noise(.09,.05,{frequency:3200,volume:.7}),o.bell(1568,.17,1.1,.28),o.bell(2093,.2,1.1,.24)},small:o=>o.bell(2093,0,.6,.24)},applause:{done:o=>{o.claps(110,1.5);for(let i of[0,.12])o.tone(700,i,.35,{type:"sine",volume:.05,to:1500})},small:o=>o.claps(18,.4)},magic:{done:o=>[0,2,4,7,9,12,14,16,19,21,24].forEach((i,e)=>o.bell(784*2**(i/12),e*.05,.7,.13)),small:o=>[12,16,19,24].forEach((i,e)=>o.bell(784*2**(i/12),e*.05,.5,.12))},chime:{done:o=>[659,880,1318].forEach((i,e)=>o.tone(i,e*.09,.3)),small:o=>[880,1175].forEach((i,e)=>o.tone(i,e*.09,.3))},none:{done:()=>{},small:()=>{}}};function nt(o){Ot().then(i=>o(new it(i)),()=>{})}function se(o){nt((ze[o]??ze.cannon).done)}function ot(o){nt((ze[o]??ze.cannon).small)}function Vt(){navigator.vibrate?.(40),nt(o=>{o.tone(170,0,.16,{type:"sine",volume:.9,to:45,attack:.002}),o.noise(0,.06,{frequency:500,volume:.6})})}async function jt(o,i,e,t){let n=await Ot(),{path:s}=await o.callApi("POST","tts_get_url",{engine_id:i.engine_id,language:i.language??void 0,message:e}),a=await fetch(s);if(!a.ok)throw new Error(`TTS ${a.status}`);let r=await n.decodeAudioData(await a.arrayBuffer());if(!t())return;Re();let c=tt=n.createBufferSource();c.buffer=r,c.connect(n.destination),await new Promise(h=>{c.onended=()=>h(),c.start()})}function Re(){tt?.stop(),tt=void 0}var F=z(class extends w{constructor(o){if(super(o),o.type!==x.PROPERTY&&o.type!==x.ATTRIBUTE&&o.type!==x.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!St(o))throw Error("`live` bindings can only contain a single expression")}render(o){return o}update(o,[i]){if(i===b||i===d)return i;let e=o.element,t=o.name;if(o.type===x.PROPERTY){if(i===e[t])return b}else if(o.type===x.BOOLEAN_ATTRIBUTE){if(!!i===e.hasAttribute(t))return b}else if(o.type===x.ATTRIBUTE&&e.getAttribute(t)===i+"")return b;return be(o),i}});var Lt="important",bi=" !"+Lt,U=z(class extends w{constructor(o){if(super(o),o.type!==x.ATTRIBUTE||o.name!=="style"||o.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(o){return Object.keys(o).reduce((i,e)=>{let t=o[e];return t==null?i:i+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${t};`},"")}update(o,[i]){let{style:e}=o.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(i)),this.render(i);for(let t of this.ft)i[t]==null&&(this.ft.delete(t),t.includes("-")?e.removeProperty(t):e[t]=null);for(let t in i){let n=i[t];if(n!=null){this.ft.add(t);let s=typeof n=="string"&&n.endsWith(bi);t.includes("-")||s?e.setProperty(t,s?n.slice(0,-11):n,s?Lt:""):e[t]=n}}return b}});var vi={tasks:"Tasks",today:"Today",must:"Must do",until:"until {time}",from:"from {time}",first:"First: {titles}",missed:"Missed",again:"Once more",you_propose:"you propose",board:"Notice board",take:"I'll do it",time_left:"{time} to do it",hours:"{n} h",minutes:"{n} min",give_back:"Give back",locked:"Not now",all_done:"All done!",add:"I did something else",what_did_you_do:"What did you do?",details:"Tell us more",example_request:"e.g. helped grandma",example_task:"e.g. maths, page 14",hand_in:"Hand in",done:"Done",close:"Close",more:"more",less:"less",read_aloud:"Read aloud: {title}",progress:"{done} of {total} done",waiting:"waiting for your parents",rejected:"not accepted",taken_back:"taken back",bonus:"Bonus",deduction:"Deduction",total:"Today's total",nothing_yet:"Nothing has happened yet",loading:"Loading …",choose_child:"Choose a child in the settings of this card.",child_gone:"This child is no longer available.",not_allowed:"You can't see this. Link your user to a child, or have it added as a parent in the options of Kinderarbeit.",no_voice:"The chosen voice isn't available.",voice_failed:"Reading aloud doesn't work right now.",card_child:"Child",card_child_help:"Not needed on a child's own device: they see themselves.",card_big_icons:"Big icons",card_tts:"Voice (optional)",card_tts_help:"With a voice, everything gets a button that reads it aloud.",parents:"Parents",nothing_to_do:"Nothing waits for you",approve:"Approve",approve_all:"Approve all {n}",reject:"Reject",points_missing:"Please set the points first.",by_deadline:"handed in automatically",suggested:"suggests {n}",original_points:"instead of {n}",children:"Children",no_children:"No children yet. Add them with the setup card.",no_children_yet:"No children yet.",counts:"{done} of {total} done",no_tasks:"Nothing to do today",points:"Points",new_task:"New task",log:"Activity",show_more:"Show more",yesterday:"Yesterday",give:"Give",take_away:"Take away",reason:"Reason (optional)",example_reason:"e.g. set the table without being asked",book:"Book",points_for:"{points} for {name}",task_for:"New task",whom:"For whom?",from_template:"From a template",title:"What is to be done?",create:"Create",created:"Created: {titles}",exists:"{title} already exists today.",reject_title:"Not yet: {title}",give_back_to_child:"Give back to child",back_to_child:"Do it again",no_second_try:"Reject for good",reject_final_title:"Reject: {title}",deadline_needed:"New deadline (the old one has passed)",kind_mandatory:"Must",kind_pool:"Board",kind_extra:"Extra",by:"by {name}",automation:"Automation",time:"Automatic",someone:"Unknown user",rework:"Change it",rework_why:"What should be different? (optional)",say_more:"Please tell us more",too_many:"That's too many points",goes_without_saying:"That goes without saying",not_agreed:"That wasn't agreed",not_done:"Not done",too_long:"Took too long",final_hint:"There is no second try. The task counts as missed.",reject_why:"What is missing? (optional)",again_until:"New deadline (optional)",revoke:"Take back approval",not_good:"Not quite done yet",do_again:"Please do it again",tick_off:"Tick off as done",delete:"Delete",assign:"Give to",reopen:"Open again",waits_automation:"Waiting for automation",deleted:"Deleted: {title}",icon:"Icon",setup:"Setup",templates:"Templates",groups:"Groups",add_child:"Add child",add_template:"New template",add_group:"New group",no_templates:"Templates are tasks that come up again and again. Parents create them with a tap, automations by their key.",no_groups:"A group creates several tasks at once, like everything for a school morning.",group_needs_templates:"Create a template first. A group consists of templates.",save:"Save",name:"Name",person:"User in Home Assistant",nobody:"None",person_hint:"Needed for the child to use its card on its own device. Only persons with a login are listed.",linked:"Linked to {name}",not_linked:"Without a login",picture:"Picture",choose_photo:"Choose photo",from_person:"From the person",remove:"Remove",photo_failed:"This picture can't be used.",color:"Color",own_color:"Own color",sound:"Sound",confetti:"Confetti",sound_cannon:"Confetti cannon",sound_fanfare:"Fanfare",sound_level_up:"Level up",sound_cash_register:"Cash register",sound_applause:"Applause",sound_magic:"Magic wand",sound_chime:"Chime",sound_none:"Only the stamp",confetti_paper:"Paper",confetti_stars:"Stars",confetti_currency:"Your currency",confetti_fireworks:"Fireworks",confetti_balloons:"Balloons",confetti_none:"None",ledger:"All bookings",ledger_of:"{points} of {name}",balance_now:"Balance",booking_reversal:"Taken back",booking_penalty:"Missed",booking_carry_over:"Older bookings",booking_manual:"Bonus",booking_task:"Task",booking_request:"Extra",who_decides:"Points",fixed:"Fixed",proposal:"Suggestion",max_points:"At most (optional)",from_time:"From (optional)",until_time:"Until (optional)",penalty:"Deduction if missed",description:"Description (optional)",after:"Only after",on_deadline:"When the time is up",deadline_miss:"Missed",deadline_submit:"Hand in",deadline_approve:"Approve",repeatable:"Can be done several times",claim_timeout:"Minutes to do it once taken",no_limit:"No limit",key:"Key for automations",contains:"What belongs to it?",choose_one:"Choose at least one template.",delete_title:"Delete {title}?",delete_child:"All tasks and points of {name} will be gone. This can't be undone.",delete_template:"Tasks that were already created stay. Automations that use this template will fail.",delete_group:"Its templates stay. Automations that use this group will fail.",mandatory:"Mandatory task",approval:"Needs approval",notify_parents:"Notify parents",help_for:"Help: {label}",help_mandatory:`If it isn't done in time, it stays on the card as missed and the deduction is booked. With notifications, the child gets a reminder shortly before.
Other tasks just disappear when the time is up.`,help_from:"Before that, the child sees the task but can't tick it off yet.",help_until:`After that, the task can't be done anymore. Choose below what happens then: it is missed, handed in or approved.
Without a time it stays open until it's done.`,help_approval:`On: points are only booked when somebody approved.
Off: they are booked right away.`,help_notify_parents:`Turn this off if an automation should decide. The trigger is “Something was handed in”.
You still see it in the parents’ card and can always decide yourselves.`,notify:"Notifications through",no_notifications:"No notifications",notice_new_task:"New task",notice_reminder:"Reminder before the deadline",notice_feedback:"Feedback from parents",notice_pool:"Notice board",why:"Reason",create_anyway:"Create anyway",choose_target:"Choose who should do it.",cancel:"Cancel",family_settings:"More settings"},xi={tasks:"Aufgaben",today:"Heute",must:"Muss",until:"bis {time}",from:"ab {time}",first:"Erst: {titles}",missed:"Verpasst",again:"Nochmal",you_propose:"du schlägst vor",board:"Schwarzes Brett",take:"Mach ich",time_left:"{time} Zeit",hours:"{n} Std.",minutes:"{n} Min.",give_back:"Zurückgeben",locked:"Geht gerade nicht",all_done:"Feierabend!",add:"Ich hab noch was gemacht",what_did_you_do:"Was hast du gemacht?",details:"Erzähl mal",example_request:"z. B. Oma geholfen",example_task:"z. B. Mathe Seite 14",hand_in:"Einreichen",done:"Fertig",close:"Schließen",more:"mehr",less:"weniger",read_aloud:"Vorlesen: {title}",progress:"{done} von {total} geschafft",waiting:"wartet auf deine Eltern",rejected:"nicht angenommen",taken_back:"zurückgenommen",bonus:"Bonus",deduction:"Abzug",total:"Tagessumme",nothing_yet:"Noch nichts passiert",loading:"Lädt …",choose_child:"Wähle in den Einstellungen der Karte ein Kind aus.",child_gone:"Dieses Kind ist nicht mehr verfügbar.",not_allowed:"Das kannst du nicht sehen. Verknüpfe deinen Benutzer mit einem Kind oder trage ihn in den Optionen von Kinderarbeit als Elternteil ein.",no_voice:"Die gewählte Stimme ist nicht verfügbar.",voice_failed:"Vorlesen klappt gerade nicht.",card_child:"Kind",card_child_help:"Auf dem Gerät des Kindes nicht nötig: Es sieht sich selbst.",card_big_icons:"Große Symbole",card_tts:"Stimme (optional)",card_tts_help:"Mit einer Stimme bekommt alles einen Knopf zum Vorlesen.",parents:"Eltern",nothing_to_do:"Nichts wartet auf dich",approve:"Genehmigen",approve_all:"Alle {n} genehmigen",reject:"Ablehnen",points_missing:"Bitte erst die Punkte festlegen.",by_deadline:"automatisch eingereicht",suggested:"schlägt {n} vor",original_points:"statt {n}",children:"Kinder",no_children:"Noch keine Kinder. Lege sie in der Verwaltungskarte an.",no_children_yet:"Noch keine Kinder.",counts:"{done} von {total} geschafft",no_tasks:"Heute nichts zu tun",points:"Punkte",new_task:"Neue Aufgabe",log:"Aktivität",show_more:"Mehr anzeigen",yesterday:"Gestern",give:"Geben",take_away:"Abziehen",reason:"Grund (optional)",example_reason:"z. B. ungefragt den Tisch gedeckt",book:"Buchen",points_for:"{points} für {name}",task_for:"Neue Aufgabe",whom:"Für wen?",from_template:"Aus einer Vorlage",title:"Was ist zu tun?",create:"Anlegen",created:"Angelegt: {titles}",exists:"{title} gibt es heute schon.",reject_title:"Noch nicht: {title}",give_back_to_child:"Zurück ans Kind",back_to_child:"Nochmal machen",no_second_try:"Endgültig ablehnen",reject_final_title:"Ablehnen: {title}",deadline_needed:"Neue Frist (die alte ist vorbei)",kind_mandatory:"Pflicht",kind_pool:"Brett",kind_extra:"Extra",by:"von {name}",automation:"Automation",time:"Automatisch",someone:"Unbekannter Benutzer",rework:"Nachbessern",rework_why:"Was soll anders sein? (optional)",say_more:"Erzähl mal genauer",too_many:"Das sind zu viele Punkte",goes_without_saying:"Das gehört einfach dazu",not_agreed:"Das war so nicht abgemacht",not_done:"Wurde nicht gemacht",too_long:"Hat zu lange gedauert",final_hint:"Es gibt keinen zweiten Versuch. Die Aufgabe gilt dann als verpasst.",reject_why:"Was fehlt noch? (optional)",again_until:"Neue Frist (optional)",revoke:"Genehmigung zurücknehmen",not_good:"Noch nicht ganz fertig",do_again:"Bitte nochmal machen",tick_off:"Als erledigt abhaken",delete:"Löschen",assign:"Geben an",reopen:"Nochmal öffnen",waits_automation:"Wartet auf Automation",deleted:"Gelöscht: {title}",icon:"Symbol",setup:"Verwaltung",templates:"Vorlagen",groups:"Gruppen",add_child:"Kind hinzufügen",add_template:"Neue Vorlage",add_group:"Neue Gruppe",no_templates:"Vorlagen sind Aufgaben, die immer wieder vorkommen. Eltern legen sie mit einem Tippen an, Automationen über ihren Schlüssel.",no_groups:"Eine Gruppe legt mehrere Aufgaben auf einmal an, zum Beispiel alles für den Schulmorgen.",group_needs_templates:"Lege zuerst eine Vorlage an. Eine Gruppe besteht aus Vorlagen.",save:"Speichern",name:"Name",person:"Benutzer in Home Assistant",nobody:"Keine",person_hint:"Nötig, damit das Kind seine Karte am eigenen Gerät nutzen kann. Hier stehen nur Personen mit Benutzerkonto.",linked:"Verknüpft mit {name}",not_linked:"Ohne Benutzerkonto",picture:"Bild",choose_photo:"Foto wählen",from_person:"Von der Person",remove:"Entfernen",photo_failed:"Dieses Bild lässt sich nicht verwenden.",color:"Farbe",own_color:"Eigene Farbe",sound:"Klang",confetti:"Konfetti",sound_cannon:"Konfettikanone",sound_fanfare:"Fanfare",sound_level_up:"Level geschafft",sound_cash_register:"Kasse",sound_applause:"Applaus",sound_magic:"Zauberstab",sound_chime:"Glöckchen",sound_none:"Nur der Stempel",confetti_paper:"Papierschnipsel",confetti_stars:"Sterne",confetti_currency:"Eure Währung",confetti_fireworks:"Feuerwerk",confetti_balloons:"Luftballons",confetti_none:"Keins",ledger:"Alle Buchungen",ledger_of:"{points} von {name}",balance_now:"Stand",booking_reversal:"Zurückgenommen",booking_penalty:"Verpasst",booking_carry_over:"Ältere Buchungen",booking_manual:"Bonus",booking_task:"Aufgabe",booking_request:"Extra",who_decides:"Punkte",fixed:"Fest",proposal:"Vorschlag",max_points:"Höchstens (optional)",from_time:"Ab (optional)",until_time:"Bis (optional)",penalty:"Abzug, wenn verpasst",description:"Beschreibung (optional)",after:"Erst nach",on_deadline:"Wenn die Zeit um ist",deadline_miss:"Verpasst",deadline_submit:"Einreichen",deadline_approve:"Genehmigen",repeatable:"Geht mehrmals",claim_timeout:"Minuten Zeit nach dem Schnappen",no_limit:"Unbegrenzt",key:"Schlüssel für Automationen",contains:"Was gehört dazu?",choose_one:"Wähle mindestens eine Vorlage aus.",delete_title:"{title} löschen?",delete_child:"Alle Aufgaben und Punkte von {name} sind dann weg. Das lässt sich nicht rückgängig machen.",delete_template:"Schon angelegte Aufgaben bleiben. Automationen mit dieser Vorlage schlagen dann fehl.",delete_group:"Die Vorlagen bleiben. Automationen mit dieser Gruppe schlagen dann fehl.",mandatory:"Pflichtaufgabe",approval:"Erfordert Freigabe",notify_parents:"Eltern benachrichtigen",help_for:"Hilfe: {label}",help_mandatory:`Wird sie nicht rechtzeitig erledigt, bleibt sie an dem Tag als verpasst stehen und der Abzug wird gebucht. Mit Benachrichtigungen wird das Kind kurz vorher erinnert.
Andere Aufgaben verschwinden einfach, wenn die Zeit um ist.`,help_from:"Vorher sieht das Kind die Aufgabe schon, kann sie aber noch nicht abhaken.",help_until:`Danach geht die Aufgabe nicht mehr. Was dann passiert, wählst du darunter: Sie gilt als verpasst, wird eingereicht oder genehmigt.
Ohne Uhrzeit bleibt sie offen, bis sie erledigt ist.`,help_approval:`An: Punkte gibt es erst, wenn jemand genehmigt hat.
Aus: Punkte gibt es sofort.`,help_notify_parents:`Schalte das aus, wenn eine Automation entscheiden soll. Der Auslöser dafür heißt „Etwas wurde eingereicht“.
Ihr seht es trotzdem in der Elternkarte und könnt jederzeit selbst entscheiden.`,notify:"Benachrichtigungen über",no_notifications:"Keine Benachrichtigungen",notice_new_task:"Neue Aufgabe",notice_reminder:"Erinnerung vor Fristende",notice_feedback:"Rückmeldung der Eltern",notice_pool:"Schwarzes Brett",why:"Grund",create_anyway:"Trotzdem anlegen",choose_target:"Wähle aus, wer das machen soll.",cancel:"Abbrechen",family_settings:"Weitere Einstellungen"};function B(o){let i=o.startsWith("de")?xi:vi;return(e,t={})=>i[e].replace(/{(\w+)}/g,(n,s)=>String(t[s]))}function Me({connection:o},i,e,t){let n=!0,s,a,r=async()=>{clearTimeout(s);try{let h=await o.subscribeMessage(m=>n&&e(m),i,{resubscribe:!1});n?a=h:h().catch(()=>{})}catch(h){if(!n)return;let{code:m,translation_key:p}=h;m==="unauthorized"?t("not_allowed"):p==="child_required"?t("choose_child"):p==="child_not_found"?t("child_gone"):s=window.setTimeout(r,5e3)}},c=()=>{r()};return o.addEventListener("ready",c),r(),()=>{n=!1,clearTimeout(s),o.removeEventListener("ready",c),a?.().catch(()=>{})}}var yi={mandatory:"mdi:exclamation-thick",pool:"mdi:pin",extra:"mdi:hand-heart"},$i=350,Ht="mdi:broom",De=class extends y{constructor(){super(...arguments);this._t=B("en");this._busy=!1}static{this.styles=Pe}static{this.properties={hass:{attribute:!1},_view:{state:!0},_problem:{state:!0},_sheet:{state:!0},_failure:{state:!0},_help:{state:!0}}}static getStubConfig(){return{}}static getConfigForm(){return{schema:[]}}setConfig(){}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),Bt().catch(()=>{}),this.hass&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._releasePage?.(),this._unsubscribe?.(),this._unsubscribe=void 0}_subscribe(){this._unsubscribe?.(),this._problem=void 0,this._unsubscribe=Me(this.hass,{type:this._command},e=>{this._view=e.children?e:void 0,this._problem=e.children?void 0:this._t("not_allowed")},e=>{this._problem=this._t(e)})}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=B(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let t=this.renderRoot.querySelector("dialog");t.open||(t.showModal(),this._releasePage=Ee());let n=e.get("_sheet");n&&n.kind!==this._sheet.kind&&(t.scrollTop=0)}e.has("_failure")&&this._failure&&this.renderRoot.querySelector(".failure")?.scrollIntoView({block:"nearest"})}async _call(e,t,n=!1){this._failure=void 0;try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1,n)??{}}catch(s){let a=await Se(this.hass,s);this._sheet?this._failure=a:A(this,a);return}}async _once(e){if(!this._busy){this._busy=!0;try{await e(),await new Promise(t=>setTimeout(t,$i))}finally{this._busy=!1}}}_finish(e,t){this._once(async()=>{await this._call(e,t)&&this._close()})}_close(){this.renderRoot.querySelector("dialog")?.close()}render(){return this.hass?!this._view||this._problem?l`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`:l`<ha-card>
      ${this._content(this._view)} ${this._sheet?this._dialog(this._sheet):d}
    </ha-card>`:d}_amount(e){return l`<span class="amount"
      >${e}<ha-icon .icon=${this._view.currency.icon}></ha-icon
    ></span>`}_tag(e){let t=e&&yi[e];return t?l`<span class="tag ${e}"
      ><ha-icon .icon=${t}></ha-icon>${this._t(`kind_${e}`)}</span
    >`:d}_face(e){return e?l`<span class="face" style=${U({"--kid":M(e)})}
      >${e.picture?l`<img src=${e.picture} alt="" />`:e.icon?l`<ha-icon .icon=${e.icon}></ha-icon>`:we(e.name)}</span
    >`:l`<span class="face"><ha-icon icon="mdi:bulletin-board"></ha-icon></span>`}_stepper(e,t,n){let s=a=>{let r=Math.max(t,Math.min(9999,Math.round(a)||0));return n(r),r};return l`<div
      class="stepper"
      @mousedown=${a=>{a.target.closest("button")&&a.preventDefault()}}
    >
      <button type="button" aria-label=${this._t("less")} @click=${()=>s(e-1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <label class="amount">
        <input
          type="number"
          inputmode="numeric"
          min=${t}
          aria-label=${this._view.currency.name}
          .value=${String(e)}
          @change=${a=>{let r=a.target;r.value=String(s(Number(r.value)))}}
        /><ha-icon .icon=${this._view.currency.icon}></ha-icon>
      </label>
      <button type="button" aria-label=${this._t("more")} @click=${()=>s(e+1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`}_choice(e,t,n){return l`<button type="button" class="chip" aria-pressed=${t} @click=${n}>
      ${e}
    </button>`}_iconPicker(e,t){return l`<ha-icon-picker
      .hass=${this.hass}
      .label=${this._t("icon")}
      .value=${e??""}
      @value-changed=${n=>{n.stopPropagation(),t(n.detail.value||null)}}
    ></ha-icon-picker>`}_helpFor(e,t){let n=this._help===e;return l`<button
      type="button"
      class="help"
      aria-label=${this._t("help_for",{label:t})}
      aria-expanded=${n}
      @click=${()=>{this._help=n?void 0:e}}
    >
      <ha-icon icon="mdi:help-circle-outline"></ha-icon>
    </button>`}_explain(...e){return this._help&&e.includes(this._help)?l`<p class="explain" role="status">${this._t(`help_${this._help}`)}</p>`:d}_time(e,t,n){let s=this._t(`${e}_time`);return l`<div class="field">
      <span class="head"
        ><label for=${e}>${s}</label>${this._helpFor(e,s)}</span
      >
      <input
        type="time"
        id=${e}
        .value=${F(t?.slice(0,5)??"")}
        @input=${a=>n(a.target.value||null)}
      />
    </div>`}_check(e,t,n){let s=this._t(e);return l`<div class="head">
        <label class="check"
          ><input
            type="checkbox"
            .checked=${t}
            @change=${a=>n(a.target.checked)}
          />${s}</label
        >${this._helpFor(e,s)}
      </div>
      ${this._explain(e)}`}_dialog(e){let[t,n]=this._form(e);return l`<dialog
      aria-label=${t}
      @close=${()=>{this._releasePage?.(),this._sheet=void 0,this._failure=void 0,this._help=void 0}}
    >
      <form @submit=${this._submitSheet}>
        <div class="top">
          <h3>${t}</h3>
          <button type="button" aria-label=${this._t("close")} @click=${this._close}>
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        ${n}
        ${this._failure?l`<p class="failure" role="alert">${this._failure}</p>`:d}
      </form>
    </dialog>`}};var ae={title:"",description:null,icon:Ht,mandatory:!1,points:1,points_mode:"fixed",max_points:null,penalty:0,on_deadline:"miss",repeatable:!1,approval:"parent",claim_timeout:null,available_from:null,deadline:null,depends_on:[]},Y=(o,i)=>o.includes(i)?o.filter(e=>e!==i):[...o,i],Z=class extends De{_taskData(i){return{title:i.title.trim(),description:i.description?.trim()||null,icon:i.icon,mandatory:i.mandatory,points:i.points,points_mode:i.points_mode,max_points:i.points_mode==="proposal"?i.max_points:null,penalty:i.mandatory?i.penalty:0,approval:i.approval,claim_timeout:i.claim_timeout,repeatable:i.repeatable,available_from:i.available_from,deadline:i.deadline,on_deadline:i.deadline?i.on_deadline:"miss",depends_on:i.depends_on}}_taskFields(i,e,{after:t,pool:n,timeout:s}){let a=r=>r.target.value;return l`<label
        >${this._t("title")}
        <input
          name="title"
          maxlength="100"
          required
          pattern=".*\\S.*"
          .value=${F(i.title)}
          @input=${r=>e({title:a(r)})}
        />
      </label>
      <label
        >${this._t("description")}
        <input
          name="description"
          .value=${F(i.description??"")}
          @input=${r=>e({description:a(r)})}
        />
      </label>
      ${this._iconPicker(i.icon,r=>e({icon:r}))}
      <h4>${this._t("who_decides")}</h4>
      <div class="chips two">
        ${["fixed","proposal"].map(r=>this._choice(this._t(r),r===i.points_mode,()=>e({points_mode:r})))}
      </div>
      ${i.points_mode==="fixed"?this._stepper(i.points,0,r=>e({points:r})):this._number("max_points",i.max_points,r=>e({max_points:r}))}
      <div class="pair">
        ${this._time("from",i.available_from,r=>e({available_from:r}))}
        ${this._time("until",i.deadline,r=>e({deadline:r}))}
      </div>
      ${this._explain("from","until")}
      ${i.deadline?l`<h4>${this._t("on_deadline")}</h4>
            <div class="chips">
              ${["miss","submit","approve"].map(r=>this._choice(this._t(`deadline_${r}`),r===i.on_deadline,()=>e({on_deadline:r})))}
            </div>`:d}
      ${this._check("mandatory",i.mandatory,r=>e({mandatory:r}))}
      ${i.mandatory?l`<h4>${this._t("penalty")}</h4>
            ${this._stepper(i.penalty,0,r=>e({penalty:r}))}`:d}
      ${this._check("approval",i.approval!=="none",r=>e({approval:r?"parent":"none"}))}
      ${i.approval==="none"?d:this._check("notify_parents",i.approval==="parent",r=>e({approval:r?"parent":"automatic"}))}
      ${n?d:l`<label class="check"
            ><input
              type="checkbox"
              name="repeatable"
              .checked=${F(i.repeatable)}
              @change=${r=>e({repeatable:r.target.checked})}
            />${this._t("repeatable")}</label
          >`}
      ${t.length&&!n?l`<h4>${this._t("after")}</h4>
            <div class="chips scroll">
              ${t.map(({key:r,title:c})=>this._choice(c,i.depends_on.includes(r),()=>e({depends_on:Y(i.depends_on,r)})))}
            </div>`:d}
      ${s?this._number("claim_timeout",i.claim_timeout&&i.claim_timeout/60,r=>e({claim_timeout:r&&Math.round(r*60)}),this._t("no_limit")):d}`}_number(i,e,t,n=""){return l`<label
      >${this._t(i)}
      <input
        class="number"
        type="number"
        inputmode="numeric"
        min="1"
        name=${i}
        placeholder=${n}
        .value=${F(e?.toString()??"")}
        @input=${s=>t(Number(s.target.value)||null)}
      />
    </label>`}};var ki=["children","templates","groups"],wi=["cannon","fanfare","level_up","cash_register","applause","magic","chime","none"],Ai=["paper","stars","currency","fireworks","balloons","none"],It="mdi:clipboard-check-outline",Kt=["new_task","reminder","feedback","pool"],Ti={name:"",color:null,icon:null,picture:null,person:null,sound:"cannon",confetti:"paper",notify:null,notices:[...Kt]},Si={ä:"ae",ö:"oe",ü:"ue",ß:"ss"};function Ft(o,i){let e=o.toLowerCase().replace(/[äöüß]/g,n=>Si[n]).normalize("NFD").replace(/[^a-z0-9\s_-]/g,"").trim().replace(/[\s_-]+/g,"_").replace(/^_|_$/g,"")||"x",t=e;for(let n=2;i.some(s=>s.key===t);n++)t=`${e}_${n}`;return t}var Ut=o=>o?.slice(0,5)??"",Be=class extends Z{constructor(){super(...arguments);this._command="kinderarbeit/subscribe_admin";this._tab="children";this._uploading=!1}static{this.styles=[Pe,Pt]}static{this.properties={_tab:{state:!0},_uploading:{state:!0}}}_deleteLater(e,t,n,s){this._sheet={kind:"delete",title:e,warning:t,action:n,data:s}}async _showLedger(e){this._sheet={kind:"ledger",child:e};let t=await this._call("get_ledger",{device_id:e.device_id,limit:200},!0);t?.response&&this._sheet?.kind==="ledger"&&(this._sheet={kind:"ledger",child:e,...t.response})}async _upload(e){let t=e.target,n=t.files?.[0];if(!n||this._uploading)return;let{child:s}=this._sheet;this._uploading=!0,this._failure=void 0;try{let a=await Nt(this.hass,n),r=this._sheet;r?.kind==="child"&&r.child===s&&(this._sheet={...r,draft:{...r.draft,picture:a,icon:null}})}catch{this._sheet&&(this._failure=this._t("photo_failed"))}finally{this._uploading=!1,t.value=""}}_submitSheet(e){e.preventDefault();let t=this._sheet,n=new FormData(e.target),s=c=>String(n.get(c)??"").trim(),{templates:a,groups:r}=this._view;if(t.kind==="child"){if(this._uploading)return;let{child:c,draft:h}=t,{name:m,person:p,color:_,icon:g,picture:u,sound:f,confetti:T,notify:le,notices:Xt}=h;this._finish("save_child",{name:m.trim(),color:_,icon:g,picture:u,sound:f,confetti:T,notify:le,notices:Xt,...c&&{device_id:c.device_id},...p!==(c?.person??null)&&{person:p}})}else if(t.kind==="template"){let{template:c,draft:h}=t;this._finish("save_template",{template:c?.key??Ft(h.title,a),...this._taskData(h)})}else if(t.kind==="group"){if(!t.draft.length){this._failure=this._t("choose_one");return}let c=s("name");this._finish("save_group",{group:t.group?.key??Ft(c,r),name:c,templates:t.draft})}else t.kind==="delete"&&this._finish(t.action,t.data)}_content(e){return l`<header>
        <ha-icon icon="mdi:cog"></ha-icon>
        <h2>${this._t("setup")}</h2>
      </header>
      <div class="tabs" role="tablist">
        ${ki.map(t=>l`<button
            role="tab"
            aria-selected=${t===this._tab}
            @click=${()=>{this._tab=t}}
          >
            ${this._t(t)}<small>${e[t].length}</small>
          </button>`)}
      </div>
      <section role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="children"?this._children(e):this._tab==="templates"?this._templates(e):this._groups(e)}
      </section>`}_add(e,t){return l`<button class="wide" @click=${t}>
      <ha-icon icon="mdi:plus"></ha-icon>${e}
    </button>`}_row(e,t,n,s,a){return l`<button class="task" @click=${a}>
      ${e}<span class="what"><span>${t}</span>${n}</span>${s}<ha-icon
        class="chevron"
        icon="mdi:chevron-right"
      ></ha-icon>
    </button>`}_children({children:e,persons:t}){return l`${e.length?l`<div class="tasks">
          ${v(e,({id:n})=>n,n=>{let s=t.find(({entity_id:a})=>a===n.person);return this._row(this._face(n),n.name,l`<small
                >${s?this._t("linked",{name:s.name}):this._t("not_linked")}</small
              >`,this._amount(D(n.balance)),()=>{this._sheet={kind:"child",child:n,draft:n}})})}
        </div>`:l`<p>${this._t("no_children_yet")}</p>`}
    ${this._add(this._t("add_child"),()=>{this._sheet={kind:"child",draft:Ti}})}
    ${this.hass.user?.is_admin?l`<a href="/config/integrations/integration/kinderarbeit">
          <ha-icon icon="mdi:tune"></ha-icon>${this._t("family_settings")}
        </a>`:d}`}_templates({templates:e}){return l`${e.length?l`<div class="tasks">
          ${v(e,({key:t})=>t,t=>{let{icon:n,title:s,mandatory:a,points:r,points_mode:c}=t,h=[t.available_from&&this._t("from",{time:Ut(t.available_from)}),t.deadline&&this._t("until",{time:Ut(t.deadline)}),c==="proposal"&&this._t("proposal")].filter(Boolean);return this._row(l`<ha-icon .icon=${n??It}></ha-icon>`,s,a||h.length?l`<small
                    >${this._tag(a?"mandatory":null)}${h.join(" · ")}</small
                  >`:d,c==="fixed"&&r?this._amount(r):d,()=>{this._sheet={kind:"template",template:t,draft:t}})})}
        </div>`:l`<p>${this._t("no_templates")}</p>`}
    ${this._add(this._t("add_template"),()=>{this._sheet={kind:"template",draft:ae}})}`}_groups({groups:e,templates:t}){let n=new Map(t.map(({key:s,title:a})=>[s,a]));return l`${e.length?l`<div class="tasks">
          ${v(e,({key:s})=>s,s=>this._row(l`<ha-icon icon="mdi:playlist-star"></ha-icon>`,s.name,l`<small
                >${s.templates.map(a=>n.get(a)??a).join(", ")}</small
              >`,d,()=>{this._sheet={kind:"group",group:s,draft:s.templates}}))}
        </div>`:l`<p>${this._t(t.length?"no_groups":"group_needs_templates")}</p>`}
    ${t.length?this._add(this._t("add_group"),()=>{this._sheet={kind:"group",draft:[]}}):d}`}_form(e){switch(e.kind){case"child":return this._childForm(e);case"template":return this._templateForm(e);case"group":return this._groupForm(e);case"ledger":return this._ledger(e);default:return[this._t("delete_title",{title:e.title}),l`<p>${e.warning}</p>
            <div class="pair">
              <button type="button" class="wide" @click=${this._close}>
                ${this._t("cancel")}
              </button>
              <button class="solid danger">${this._t("delete")}</button>
            </div>`]}}_deleteButton(e){return l`<button type="button" class="wide danger" @click=${e}>
      <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
    </button>`}_keyHint(e){return e?l`<small class="key">${this._t("key")}: <code>${e}</code></small>`:d}_childForm(e){let{child:t,draft:n}=e,{children:s,persons:a,currency:r,notify_targets:c}=this._view,h=u=>{this._sheet={...e,draft:{...n,...u}}},m=a.find(({entity_id:u})=>u===n.person),p=u=>{let f=a.find(({entity_id:T})=>T===u);h({person:f?.entity_id??null,...f&&(!n.name.trim()||n.name===m?.name)&&{name:f.name},...f&&!n.icon&&(!n.picture||n.picture===m?.picture)&&{picture:f.picture}})},_=s.filter(({id:u})=>u!==t?.id).map(u=>u.person),g=t?M({id:t.id,color:n.color}):n.color;return[t?.name??this._t("add_child"),l`<label
          >${this._t("person")}
          <select
            @change=${u=>p(u.target.value)}
          >
            <option value="" ?selected=${!m}>${this._t("nobody")}</option>
            ${a.filter(({entity_id:u})=>!_.includes(u)).map(({entity_id:u,name:f})=>l`<option value=${u} ?selected=${u===n.person}>${f}</option>`)}
          </select>
          <small>${this._t("person_hint")}</small>
        </label>
        <label
          >${this._t("name")}
          <input
            maxlength="50"
            required
            pattern=".*\\S.*"
            .value=${n.name}
            @input=${u=>h({name:u.target.value})}
          />
        </label>
        <h4>${this._t("picture")}</h4>
        <div class="photo" aria-busy=${this._uploading}>
          ${this._face({...n,id:t?.id??"",name:n.name||"?",color:g})}
          <div class="chips">
            <label class="chip"
              ><input type="file" accept="image/*" @change=${this._upload} /><ha-icon
                icon="mdi:camera"
              ></ha-icon
              >${this._t("choose_photo")}</label
            >
            ${m?.picture&&m.picture!==n.picture?this._option(this._t("from_person"),()=>h({picture:m.picture,icon:null})):d}
            ${n.picture?this._option(this._t("remove"),()=>h({picture:null})):d}
          </div>
        </div>
        ${this._iconPicker(n.icon,u=>h(u?{icon:u,picture:null}:{icon:u}))}
        <h4>${this._t("color")}</h4>
        <div class="colors">
          ${Je.map(u=>l`<button
              type="button"
              style="background: ${u}"
              aria-label=${u}
              aria-pressed=${u===g}
              @click=${()=>h({color:u})}
            ></button>`)}
          <input
            type="color"
            aria-label=${this._t("own_color")}
            .value=${g??"#6b7280"}
            @change=${u=>h({color:u.target.value})}
          />
        </div>
        <h4>${this._t("sound")}</h4>
        <div class="chips">
          ${wi.map(u=>this._choice(this._t(`sound_${u}`),u===n.sound,()=>{se(u),h({sound:u})}))}
        </div>
        <h4>${this._t("confetti")}</h4>
        <div class="chips confetti">
          ${Ai.map(u=>this._choice(u==="currency"?l`<ha-icon .icon=${r.icon}></ha-icon>${this._t("confetti_currency")}`:this._t(`confetti_${u}`),u===n.confetti,()=>{let f=this.renderRoot.querySelector(".confetti"),T=f.querySelector("ha-icon");u!=="none"&&ke(u,f,Ce(T)),h({confetti:u})}))}
        </div>
        <label
          >${this._t("notify")}
          <select
            @change=${u=>h({notify:u.target.value||null})}
          >
            <option value="" ?selected=${!n.notify}>${this._t("no_notifications")}</option>
            ${[...new Set([...t?.notify?[t.notify]:[],...c])].map(u=>l`<option value=${u} ?selected=${u===n.notify}>
                  ${u}
                </option>`)}
          </select>
        </label>
        ${n.notify?l`<div class="chips" role="group" aria-label=${this._t("notify")}>
              ${Kt.map(u=>this._choice(this._t(`notice_${u}`),n.notices.includes(u),()=>h({notices:Y(n.notices,u)})))}
            </div>`:d}
        <button class="solid" ?disabled=${this._uploading}>${this._t("save")}</button>
        ${t?l`<button type="button" class="wide" @click=${()=>this._showLedger(t)}>
                <ha-icon icon="mdi:format-list-bulleted"></ha-icon>${this._t("ledger")}
              </button>
              ${this._deleteButton(()=>this._deleteLater(t.name,this._t("delete_child",{name:t.name}),"delete_child",{device_id:t.device_id}))}`:d}`]}_option(e,t){return l`<button type="button" class="chip" @click=${t}>${e}</button>`}_ledger(e){let{child:t,balance:n,entries:s}=e,a=this._view.currency.name;return[this._t("ledger_of",{points:a,name:t.name}),s?l`<div class="total">
              <span>${this._t("balance_now")}</span>
              <span class="balance ${n<0?"debt":""}"
                >${this._amount(D(n))}</span
              >
            </div>
            ${s.length?l`<div class="tasks">${s.map(r=>this._booking(r))}</div>`:l`<p>${this._t("nothing_yet")}</p>`}`:l`<p>${this._t("loading")}</p>`]}_booking({points:e,kind:t,created_at:n,title:s,reason:a}){let r=t==="manual"&&e<0?this._t("deduction"):this._t(`booking_${t}`),c=s??a??r,h=[I(this.hass,n),c!==r&&t!=="task"&&r,s&&a];return l`<div class="task">
      <span class="what"
        ><span>${c}</span><small>${h.filter(Boolean).join(" · ")}</small></span
      >
      <span class=${e<0?"minus":""}>${this._amount(C(e))}</span>
    </div>`}_templateForm(e){let{template:t,draft:n}=e,s=r=>{this._sheet={...e,draft:{...n,...r}}},a=this._view.templates.filter(({key:r})=>r!==t?.key);return[t?.title??this._t("add_template"),l`${this._taskFields(n,s,{after:a,pool:!1,timeout:!!t?.claim_timeout})}
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(t?.key)}
        ${t?this._deleteButton(()=>this._deleteLater(t.title,this._t("delete_template"),"delete_template",{template:t.key})):d}`]}_groupForm(e){let{group:t,draft:n}=e;return[t?.name??this._t("add_group"),l`<label
          >${this._t("name")}
          <input
            name="name"
            maxlength="100"
            required
            pattern=".*\\S.*"
            value=${t?.name??""}
          />
        </label>
        <h4>${this._t("contains")}</h4>
        <div class="chips">
          ${this._view.templates.map(({key:s,title:a,icon:r})=>this._choice(l`<ha-icon .icon=${r??It}></ha-icon>${a}`,n.includes(s),()=>{this._sheet={...e,draft:Y(n,s)}}))}
        </div>
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(t?.key)}
        ${t?this._deleteButton(()=>this._deleteLater(t.name,this._t("delete_group"),"delete_group",{group:t.key})):d}`]}};var k=z(class extends w{constructor(o){if(super(o),o.type!==x.ATTRIBUTE||o.name!=="class"||o.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(o){return" "+Object.keys(o).filter(i=>o[i]).join(" ")+" "}update(o,[i]){if(this.st===void 0){this.st=new Set,o.strings!==void 0&&(this.nt=new Set(o.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in i)i[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(i)}let e=o.element.classList;for(let t of this.st)t in i||(e.remove(t),this.st.delete(t));for(let t in i){let n=!!i[t];n===this.st.has(t)||this.nt?.has(t)||(n?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return b}});var qt=N`
  :host {
    --ink: light-dark(#1d2b3f, #f3efe4);
    --paper: light-dark(#fffdf6, #2c394c);
    --muted: light-dark(#5a6372, #aeb8c7);
    --rule: light-dark(#d5cfbf, #4a5a70);
    --red: light-dark(#bd2f27, #ff8b80);
    --yellow: #f7c325;
    --dark: #1d2b3f;
    --title: "Kinderarbeit Grandstander", var(--ha-font-family-body, sans-serif);
    display: block;
  }
  * {
    box-sizing: border-box;
    min-width: 0;
  }
  ha-card {
    /* Any color works for a child: dark enough for white text. */
    --head: color-mix(in oklab, var(--kid) 70%, #101c2c);
    --head: oklch(from var(--kid) min(l, 0.45) min(c, 0.15) h);
    --body: light-dark(
      color-mix(in oklab, var(--head) 20%, #fff),
      color-mix(in oklab, var(--head) 30%, #151c27)
    );
    --ha-card-border-radius: 18px;
    display: block;
    overflow: hidden;
    border: 0;
    background: var(--body);
    color: var(--ink);
    font: 500 16px/1.35 "Kinderarbeit Rubik", var(--ha-font-family-body, sans-serif);
    user-select: none;
    -webkit-user-select: none;
  }
  ha-card.empty {
    padding: 24px;
    background: var(--ha-card-background, var(--card-background-color));
    color: var(--primary-text-color);
  }
  ha-icon {
    --mdc-icon-size: 1em;
    display: inline-flex;
    flex: none;
    line-height: 1;
  }
  h2,
  h3,
  .amount,
  .press,
  .none,
  .seal,
  .sum {
    font-family: var(--title);
    font-weight: 800;
  }
  h2,
  h3 {
    margin: 0;
    line-height: 1.1;
  }
  button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  button:focus-visible,
  input:focus-visible,
  textarea:focus-visible {
    outline: 3px solid var(--ink);
    outline-offset: 2px;
  }
  small {
    color: var(--muted);
    font-size: 14px;
  }
  .amount {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  header {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 18px 16px 16px;
    background: var(--head);
    color: #fff;
  }
  .badge {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 56px;
    height: 64px;
    padding-top: 9px;
    border-radius: 9px;
    background: #fffdf6;
    color: var(--dark);
    font: 800 34px/1 var(--title);
  }
  .badge::before {
    position: absolute;
    top: 5px;
    width: 18px;
    height: 5px;
    border-radius: 4px;
    background: var(--head);
    content: "";
  }
  .badge img {
    width: 44px;
    height: 44px;
    border-radius: 6px;
    object-fit: cover;
  }
  .who {
    flex: 1;
  }
  h2 {
    overflow: hidden;
    font-size: 25px;
    text-overflow: ellipsis;
  }
  .holes {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }
  .holes i {
    width: 15px;
    height: 15px;
    border: 2px solid #ffffffa6;
    border-radius: 50%;
  }
  .holes .done {
    border-color: var(--yellow);
    background: var(--yellow);
  }
  .holes .missed {
    border-style: dotted;
    opacity: 0.6;
  }
  .pts {
    display: flex;
    flex: none;
    align-items: center;
    min-height: 50px;
    padding: 0 14px 0 24px;
    border-radius: 8px;
    background: var(--yellow);
    color: var(--dark);
    font-size: 23px;
    clip-path: polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%);
  }
  .pts.debt {
    background: #dcd8ce;
    color: #4b5360;
  }

  .tabs {
    display: flex;
    gap: 4px;
    padding: 0 12px;
    background: var(--head);
  }
  .tabs button {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    border-radius: 12px 12px 0 0;
    color: #fff;
    font-weight: 700;
  }
  .tabs button:focus-visible {
    outline-color: var(--yellow);
    outline-offset: -4px;
  }
  .tabs ha-icon {
    font-size: 22px;
  }
  .tabs [aria-selected="true"] {
    background: var(--body);
    color: var(--ink);
  }
  .body {
    display: flex;
    flex-direction: column;
    gap: 11px;
    min-height: 220px;
    padding: 16px 14px;
  }
  .body > h3 {
    margin: 8px 2px 0;
    font-size: 19px;
  }

  .ticket {
    /* Two half circles are punched out where the stub is torn off. */
    --punched:
      radial-gradient(circle 8px at calc(100% - 78px) 0, #0000 98%, #000) top / 100% 51%
        no-repeat,
      radial-gradient(circle 8px at calc(100% - 78px) 100%, #0000 98%, #000) bottom / 100%
        51% no-repeat;
    position: relative;
    display: flex;
    align-items: stretch;
    width: 100%;
    min-height: 74px;
    border-radius: 10px;
    background: var(--paper);
    text-align: start;
    -webkit-mask: var(--punched);
    mask: var(--punched);
    transition: transform 0.15s;
  }
  .ticket:has(.all:active) {
    transform: scale(0.97) rotate(-0.6deg);
  }
  /* The whole ticket can be tapped, except for the button to read it aloud. */
  .all {
    position: absolute;
    inset: 0;
    border-radius: 10px;
  }
  .all:focus-visible {
    outline-offset: -4px;
  }
  .ticket .say {
    order: 1;
    align-self: center;
    margin-inline-end: 8px;
  }
  .ticket .stub {
    order: 2;
  }
  .ticket .icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 58px;
    border-radius: 10px 0 0 10px;
    background: var(--task);
    color: #fff;
    font-size: 32px;
  }
  .text {
    flex: 1;
    align-self: center;
    padding: 12px 8px 12px 13px;
    overflow-wrap: anywhere;
  }
  .text b {
    display: block;
    font-size: 17px;
    line-height: 1.2;
  }
  .text small {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
    margin-top: 3px;
  }
  .text small span {
    flex: 1;
  }
  .text .how {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
  }
  .text .again {
    color: var(--red);
    font-weight: 700;
  }
  .text em {
    color: var(--red);
    font-style: normal;
    font-weight: 700;
    text-decoration: underline 2px;
  }
  .stub {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 78px;
    border-inline-start: 3px dotted var(--rule);
    font-size: 23px;
  }
  .stub > ha-icon {
    color: var(--muted);
  }
  .back {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    margin-inline-start: auto;
    padding: 0 10px;
    font-size: 15px;
    font-weight: 700;
  }

  .seal {
    position: absolute;
    top: 50%;
    right: 26px;
    display: none;
    place-content: center;
    justify-items: center;
    width: 76px;
    height: 76px;
    margin-top: -38px;
    border: 4px double var(--red);
    border-radius: 50%;
    outline: 2px solid var(--red);
    outline-offset: -9px;
    background: color-mix(in srgb, var(--paper) 82%, transparent);
    color: var(--red);
    font-size: 14px;
    line-height: 1;
    rotate: -16deg;
  }
  .seal ha-icon {
    font-size: 26px;
  }
  .go .seal {
    display: grid;
    animation: slam 0.28s cubic-bezier(0.5, 0, 0.9, 0.6);
  }
  .go {
    animation: jolt 0.3s 0.22s;
  }

  .ticket.off {
    min-height: 62px;
    background: color-mix(in srgb, var(--paper) 50%, var(--body));
    color: var(--muted);
    -webkit-mask: none;
    mask: none;
  }
  .off .icon {
    background: none;
    color: inherit;
  }
  .ticket.off:not(.missed) {
    padding-bottom: 7px;
  }
  .ticket.off:not(.missed)::after {
    position: absolute;
    inset: auto 0 0;
    height: 7px;
    border-radius: 0 0 10px 10px;
    background: repeating-linear-gradient(
      -55deg,
      var(--yellow) 0 11px,
      var(--dark) 11px 22px
    );
    content: "";
  }
  .missed b {
    text-decoration: line-through;
  }

  .board {
    margin-top: 4px;
    padding: 12px;
    border-radius: 12px;
    background: light-dark(#b9824d, #5d4431);
    box-shadow: inset 0 0 0 5px light-dark(#8b5a2c, #3f2d20);
  }
  .board h3 {
    margin: 3px 6px 14px;
    color: light-dark(#1d1206, #fff);
    font-size: 19px;
  }
  .board > div {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(136px, 100%), 1fr));
    gap: 14px 12px;
    padding: 0 5px 6px;
  }
  .note {
    position: relative;
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    justify-items: center;
    gap: 2px;
    padding: 20px 9px 9px;
    background: #fff3b0;
    color: var(--dark);
    text-align: center;
    overflow-wrap: anywhere;
    rotate: -1.6deg;
  }
  .note:nth-child(even) {
    background: #cdeaf7;
    rotate: 1.4deg;
  }
  .note:nth-child(3n) {
    background: #fbd3d0;
  }
  .note > ha-icon {
    font-size: 36px;
  }
  .note small {
    color: #46505f;
  }
  .note::before {
    position: absolute;
    top: -6px;
    left: calc(50% - 8px);
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ff9d92, #c4261c 60%);
    content: "";
  }
  .note .say {
    position: absolute;
    top: 8px;
    right: 8px;
  }
  .take {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0 8px;
    width: 100%;
    min-height: 46px;
    margin-top: 6px;
    padding: 4px;
    border-radius: 8px;
    background: var(--dark);
    color: #fff;
    font-size: 15px;
    font-weight: 700;
  }
  .take .amount {
    color: var(--yellow);
  }
  .take:disabled {
    background: none;
    color: #46505f;
    cursor: default;
  }
  .take:active:enabled {
    transform: scale(0.94);
  }

  .add {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 54px;
    margin-top: 4px;
    border: 2px dashed var(--muted);
    border-radius: 10px;
    font-weight: 700;
  }
  .add ha-icon {
    font-size: 22px;
  }
  .none {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 24px 10px;
    font-size: 26px;
    text-align: center;
  }
  .none ha-icon {
    font-size: 92px;
  }

  .big {
    --punched:
      radial-gradient(circle 12px at 0 calc(100% - 120px), #0000 98%, #000) left / 51% 100%
        no-repeat,
      radial-gradient(circle 12px at 100% calc(100% - 120px), #0000 98%, #000) right / 51%
        100% no-repeat;
    position: relative;
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 18px 16px;
    border-radius: 14px;
    background: var(--paper);
    /* Below the header of the dashboard. */
    scroll-margin-top: 76px;
    -webkit-mask: var(--punched);
    mask: var(--punched);
  }
  .big h3 {
    margin-top: 4px;
    font-size: 27px;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .big .text {
    padding: 0;
    text-align: center;
  }
  .big .text small {
    justify-content: center;
    font-size: 16px;
  }
  .big .text:not(:has(small)) {
    display: none;
  }
  .big > .amount {
    font-size: 26px;
  }
  .big hr {
    width: calc(100% - 8px);
    margin: 4px 0 8px;
    border: 0;
    border-top: 4px dotted var(--rule);
  }
  .picture {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    width: 100%;
    height: 168px;
    border-radius: 10px;
    background: var(--task);
    color: #fff;
    font-size: 124px;
  }
  .picture > ha-icon {
    animation: sway 2.4s infinite;
  }
  .say {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 2px #1d2b3f33;
    color: var(--dark);
    font-size: 26px;
  }
  .picture .say {
    position: absolute;
    right: 10px;
    bottom: 10px;
    width: 64px;
    height: 64px;
    font-size: 38px;
  }
  .say.speaking {
    animation: sway 0.5s infinite;
  }
  .ring {
    position: absolute;
    inset: -4px;
    border: 5px solid #8886;
    border-top-color: var(--yellow);
    border-radius: 50%;
    animation: turn 0.8s linear infinite;
  }
  .big.off .picture {
    background: var(--muted);
    color: var(--paper);
  }
  .locked {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 82px;
    margin: 0 0 7px;
    font-size: 20px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .locked ha-icon {
    font-size: 40px;
  }
  .press {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: 100%;
    min-height: 82px;
    margin-bottom: 7px;
    border-radius: 14px;
    background: #c4322a;
    box-shadow: 0 7px 0 #7d1a14;
    color: #fff;
    font-size: 28px;
  }
  .press ha-icon {
    font-size: 54px;
  }
  .press:active {
    transform: translateY(6px);
    box-shadow: 0 1px 0 #7d1a14;
  }
  .big .seal {
    top: 50px;
    right: calc(50% - 85px);
    width: 170px;
    height: 170px;
    margin: 0;
    border-width: 8px;
    outline-width: 4px;
    outline-offset: -18px;
    font-size: 30px;
  }
  .big .seal ha-icon {
    font-size: 62px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(104px, 30%), 1fr));
    gap: 14px 11px;
    padding-top: 4px;
  }
  .grid button {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 3px;
    min-height: 104px;
    padding: 11px 4px 7px;
    border-bottom: 7px solid var(--task);
    border-radius: 10px;
    background: var(--paper);
    transition: transform 0.15s;
  }
  .grid button:active {
    transform: scale(0.93);
  }
  .grid button > ha-icon {
    color: light-dark(var(--task), #fff);
    font-size: 44px;
  }
  .grid .amount {
    font-size: 19px;
  }
  .grid .off {
    --task: var(--muted);
    background: color-mix(in srgb, var(--paper) 50%, var(--body));
  }
  .grid .off > ha-icon {
    color: var(--muted);
  }
  .grid .off {
    color: var(--muted);
  }
  .name {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.15;
    overflow-wrap: anywhere;
    hyphens: auto;
  }
  .why {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 14px;
    line-height: 1.15;
    text-align: start;
  }

  .receipt {
    --torn: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% /
      16px 100%;
    padding: 18px 16px 26px;
    background: var(--paper);
    font-variant-numeric: tabular-nums;
    -webkit-mask: var(--torn);
    mask: var(--torn);
  }
  .receipt h3 {
    margin-bottom: 10px;
    padding-bottom: 10px;
    border-bottom: 2px dashed var(--rule);
    font-size: 24px;
    text-align: center;
  }
  .line {
    display: grid;
    grid-template-columns: auto 24px minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    overflow-wrap: anywhere;
  }
  .line:has(.say) {
    grid-template-columns: auto 24px minmax(0, 1fr) auto auto;
  }
  .line time {
    min-width: 40px;
    color: var(--muted);
    font-size: 14px;
  }
  .line > ha-icon {
    font-size: 22px;
  }
  .line small {
    display: block;
  }
  .line > b {
    font-size: 18px;
    white-space: nowrap;
  }
  .line > b ha-icon {
    color: var(--muted);
    font-size: 18px;
  }
  .quiet {
    color: var(--muted);
  }
  .minus > b {
    color: var(--red);
  }
  .sum {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 12px;
    border-top: 2px dashed var(--rule);
    font-size: 21px;
  }

  dialog {
    overscroll-behavior: contain;
    width: min(100%, 480px);
    max-width: none;
    max-height: 92dvh;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: 18px 18px 0 0;
    background: var(--body);
    color: var(--ink);
  }
  dialog[open] {
    animation: rise 0.35s cubic-bezier(0.2, 1.2, 0.5, 1);
  }
  dialog::backdrop {
    background: #0c1524a6;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px 16px calc(18px + env(safe-area-inset-bottom, 0px));
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .top h3 {
    flex: 1;
    font-size: 25px;
    overflow-wrap: anywhere;
  }
  .top button,
  .steps button {
    display: grid;
    flex: none;
    place-items: center;
    width: 54px;
    height: 54px;
    border-radius: 10px;
    background: var(--paper);
    font-size: 26px;
  }
  textarea,
  input {
    border: 2px solid var(--rule);
    border-radius: 10px;
    background: var(--paper);
    color: inherit;
  }
  textarea {
    width: 100%;
    padding: 11px;
    font: inherit;
    resize: none;
    user-select: text;
    -webkit-user-select: text;
  }
  .steps {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  .steps .amount {
    font-size: 34px;
  }
  .steps input {
    width: 2.6em;
    height: 54px;
    padding: 0;
    font: inherit;
    text-align: center;
    appearance: textfield;
    -moz-appearance: textfield;
  }
  .steps input::-webkit-inner-spin-button {
    display: none;
  }
  dialog .press {
    min-height: 58px;
    font-size: 24px;
  }

  @keyframes slam {
    from {
      transform: scale(3.2);
      opacity: 0;
    }
  }
  @keyframes jolt {
    25% {
      transform: translate(-3px, 4px) rotate(-1deg);
    }
    60% {
      transform: translate(3px, -1px) rotate(0.7deg);
    }
  }
  @keyframes sway {
    0%,
    100% {
      transform: rotate(-3deg);
    }
    50% {
      transform: rotate(4deg) scale(1.05);
    }
  }
  @keyframes turn {
    to {
      rotate: 1turn;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
      transition: none !important;
    }
    /* Still has to show that something is going on. */
    .ring {
      animation: turn 3s linear infinite !important;
    }
  }
`;var Ei=[["Grandstander","800","grandstander-latin-800-normal"],["Rubik","500","rubik-latin-500-normal"],["Rubik","700","rubik-latin-700-normal"]],Wt=!1;function Gt(){if(!Wt){Wt=!0;for(let[o,i,e]of Ei){let t=new URL(`fonts/${e}.woff2`,import.meta.url).href;document.fonts.add(new FontFace(`Kinderarbeit ${o}`,`url("${t}")`,{weight:i,display:"swap"}))}}}function Ne(o){let i=[];return o.deadline&&i.push(Date.parse(o.deadline)),o.claimed_at&&o.claim_timeout&&i.push(Date.parse(o.claimed_at)+o.claim_timeout*1e3),i.length?new Date(Math.min(...i)):void 0}function Zt(o,i){return(Ne(o)?.getTime()??1/0)-(Ne(i)?.getTime()??1/0)||0}var Ci=["#c8324a","#2f6fd6","#7a4fc0","#2f8f5b","#c9540a","#0f7f8c"],Pi=950,Yt=o=>new Promise(i=>setTimeout(i,o)),Oe=class extends y{constructor(){super();this._tab="tasks";this._busy=!1;this._t=B("en");new xe(this)}static{this.styles=qt}static{this.properties={hass:{attribute:!1},_config:{state:!0},_view:{state:!0},_problem:{state:!0},_tab:{state:!0},_selected:{state:!0},_stamped:{state:!0},_busy:{state:!0},_sheet:{state:!0},_speech:{state:!0}}}static getStubConfig(e){let t=Te(e)[0]?.id;return t?{device_id:t}:{}}static getConfigElement(){return document.createElement("kinderarbeit-child-card-editor")}setConfig(e){let t=this._config;this._config=e,this._unsubscribe&&(t?.device_id!==e.device_id||t?.tts_engine!==e.tts_engine)&&this._subscribe()}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),Gt(),this.hass&&this._config&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._releasePage?.(),this._unsubscribe?.(),this._unsubscribe=void 0,Re()}_subscribe(){this._unsubscribe?.(),this._problem=void 0;let{device_id:e,tts_engine:t}=this._config;this._unsubscribe=Me(this.hass,{type:"kinderarbeit/subscribe_child",...e&&{device_id:e},...t&&{tts_engine:t}},n=>this._receive(n),n=>{this._problem=this._t(n)})}_receive(e){if(!e.child){this._view=this._nextView=void 0,this._problem=this._t("child_gone");return}this._problem=void 0,this._stamped?this._nextView=e:this._show(e)}_show(e){let t=this._view;this._view=e,!(t?.child.id!==e.child.id||e.balance<=t.balance)&&this.updateComplete.then(()=>{let n=this.renderRoot.querySelector(".pts");n&&(W()||n.animate([{scale:1.3},{scale:1}],{duration:400,easing:"ease-out"}),this._throwConfetti(n),ot(e.child.sound))})}_throwConfetti(e){let t=this.renderRoot.querySelector(".pts ha-icon");ke(this._view.child.confetti,e,t?Ce(t):void 0)}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=B(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&this._config&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let t=this.renderRoot.querySelector("dialog");t&&!t.open&&(t.showModal(),this._releasePage=Ee())}}async _call(e,t){try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1),!0}catch(n){return A(this,await Se(this.hass,n)),!1}}async _once(e){if(!this._busy){this._busy=!0;try{await e()}finally{this._busy=!1}}}_finish(e){if(e.points_mode==="proposal"){this._sheet={task:e,points:Math.min(e.points||3,e.max_points??9999)};return}this._once(()=>this._stamp(e))}async _stamp(e){this._stamped=e.id,Vt();let t=Yt(Pi),[n]=await Promise.all([this._call("submit_task",{task_id:e.id,device_id:this._view.child.device_id}),Yt(150)]);if(n){let a=this.renderRoot.querySelector(".go .seal");a&&this._throwConfetti(a),se(this._view.child.sound),await t}this._stamped=void 0;let s=this._nextView;this._nextView=void 0,s&&this._show(s)}_take(e){this._once(async()=>{let t={task_id:e.id,device_id:this._view.child.device_id};await this._call("claim_task",t)&&(this._selected=e.id,ot(this._view.child.sound))})}_giveBack(e){this._once(()=>this._call("release_task",{task_id:e.id,device_id:this._view.child.device_id}))}_select(e){this._selected=e.id,this.updateComplete.then(()=>this.renderRoot.querySelector(".big")?.scrollIntoView({block:"nearest",behavior:W()?"auto":"smooth"}))}_handIn(e){e.preventDefault();let{task:t,points:n}=this._sheet,s=new FormData(e.target),a=String(s.get("text")??"").trim();this._once(async()=>{let r=this._view.child.device_id;(t?await this._call("submit_task",{task_id:t.id,device_id:r,...a&&{text:a},...t.points_mode==="proposal"&&{points:n}}):await this._call("request_points",{device_id:r,text:a,points:n}))&&(se(this._view.child.sound),this._closeSheet())})}_closeSheet(){this.renderRoot.querySelector("dialog")?.close()}_keepFocus(e){e.target.closest("button")&&e.preventDefault()}_setPoints(e){let{task:t}=this._sheet,n=t?.max_points??9999;this._sheet={...this._sheet,points:Math.max(1,Math.min(n,Math.round(e)||1))}}async _read(e,t){let n=this._speech?.id===e;if(n&&this._speech.loading||(Re(),this._speech=void 0,n))return;let s=this._view?.speech;if(!s)return A(this,this._t("no_voice"));let a={id:e,loading:!0};this._speech=a;try{await jt(this.hass,s,t,()=>this._speech!==a?!1:(this._speech=a={id:e,loading:!1},!0))}catch(r){if(this._speech!==a)return;console.warn("Kinderarbeit:",et(r)),A(this,this._t("voice_failed"))}finally{this._speech===a&&(this._speech=void 0)}}_spoken(e){return[e.title,e.lock_reason?this._why(e):e.rejected?this._again(e):e.description,!e.lock_reason&&this._due(e)].filter(Boolean).join(". ")}_again(e){return[this._t("again"),e.rejection_reason].filter(Boolean).join(": ")}_due(e){let t=Ne(e);return t&&this._t("until",{time:this._time(t)})}_why(e){return e.lock_reason==="missed"?this._t("missed"):e.lock_reason==="dependencies"?this._t("first",{titles:e.waits_for.join(", ")}):this._t("from",{time:this._time(e.available_from)})}_time(e){return I(this.hass,e)}_duration(e){return e>=3600?this._t("hours",{n:Math.round(e/360)/10}):this._t("minutes",{n:Math.round(e/60)})}render(){if(!this.hass)return d;let e=this._view;if(!e||this._problem)return l`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`;let{child:t}=e;return l`<ha-card
      style=${U({"--kid":M(t)})}
    >
      <header>
        <span class="badge">
          ${t.picture?l`<img src=${t.picture} alt="" />`:t.icon?l`<ha-icon .icon=${t.icon}></ha-icon>`:we(t.name)}
        </span>
        <div class="who">
          <h2>${t.name}</h2>
          ${this._progress(e.progress)}
        </div>
        <span
          class=${k({pts:!0,debt:e.balance<0})}
          aria-label="${e.balance} ${e.currency.name}"
          >${this._amount(e.balance)}</span
        >
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks","mdi:format-list-checks")}
        ${this._tabButton("today","mdi:receipt-text")}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="today"?this._today(e.today):this._tasks(e)}
      </div>
      ${this._sheet?this._dialog(this._sheet):d}
    </ha-card>`}_amount(e){return l`<span class="amount"
      >${typeof e=="number"?D(e):e}<ha-icon
        .icon=${this._view.currency.icon}
      ></ha-icon
    ></span>`}_progress(e){let t=e.length;if(!t)return d;let n=e.filter(s=>s==="done").length;return l`<div
      class="holes"
      role="img"
      aria-label=${this._t("progress",{done:n,total:t})}
    >
      ${t>12?l`<b>${n}/${t}</b>`:e.map(s=>l`<i class=${s}></i>`)}
    </div>`}_tabButton(e,t){return l`<button
      role="tab"
      aria-selected=${this._tab===e}
      @click=${()=>{this._tab=e}}
    >
      <ha-icon .icon=${t}></ha-icon>${this._t(e)}
    </button>`}_icon(e){return l`<ha-icon .icon=${e.icon??"mdi:clipboard-check-outline"}></ha-icon>`}_seal(){return l`<span class="seal" aria-hidden="true"
      ><ha-icon icon="mdi:check-bold"></ha-icon>${this._t("done")}</span
    >`}_color(e){return U({"--task":Qe(e.icon??e.title,Ci)})}_split(e){let t=[...e.tasks].sort(Zt);return{open:t.filter(n=>!n.lock_reason),locked:t.filter(n=>n.lock_reason)}}_allDone(e){return l`<div class="none">
      <ha-icon .icon=${e.progress.includes("done")?"mdi:party-popper":"mdi:sofa"}></ha-icon>
      ${this._t("all_done")}
    </div>`}_tasks(e){let{open:t,locked:n}=this._split(e),s=this._config?.big_icons?[...t,...n].find(a=>a.id===this._selected)??t[0]:void 0;return l`
      ${s?this._bigTicket(s):d}
      ${t.length?this._list(t,s):this._allDone(e)}
      ${e.pool.length?l`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${v(e.pool,a=>a.id,a=>this._note(a))}</div>
          </section>`:d}
      ${n.some(a=>a!==s)?l`<h3>${this._t("locked")}</h3>
            ${this._list(n,s)}`:d}
      ${this._addButton()}
    `}_list(e,t){if(!this._config?.big_icons)return v(e,s=>s.id,s=>this._ticket(s));let n=e.filter(s=>s!==t);return n.length?l`<div class="grid">
          ${v(n,s=>s.id,s=>this._tile(s))}
        </div>`:d}_sayButton(e,t,n){if(!this._config?.tts_engine)return d;let s=this._speech?.id===e?this._speech:void 0,a=!!s?.loading;return l`<button
      class=${k({say:!0,speaking:!!s&&!a})}
      aria-busy=${a}
      aria-label=${this._t("read_aloud",{title:t})}
      @click=${()=>this._read(e,n)}
    >
      <ha-icon icon="mdi:volume-high"></ha-icon>
      ${a?l`<span class="ring"></span>`:d}
    </button>`}_sayTask(e){return this._sayButton(e.id,e.title,this._spoken(e))}_worth(e){return e.lock_reason?d:e.points_mode==="proposal"?this._amount("?"):e.points?this._amount(e.points):d}_details(e){if(e.lock_reason)return l`<small
        ><ha-icon .icon=${this._lockIcon(e)}></ha-icon><span>${this._why(e)}</span></small
      >`;let t=[this._due(e),e.points_mode==="proposal"&&this._t("you_propose")].filter(Boolean);return l`${e.rejected?l`<small class="again">${this._again(e)}</small>`:e.description?l`<small class="how">${e.description}</small>`:d}
    ${e.mandatory||t.length?l`<small
          >${e.mandatory?l`<em>${this._t("must")}</em>`:d}
          ${t.join(" · ")}</small
        >`:d}`}_backButton(e){return e.from_pool&&!e.lock_reason?l`<button class="back" @click=${()=>this._giveBack(e)}>
          <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
        </button>`:d}_addButton(){return l`<button
      class="add"
      @click=${()=>{this._sheet={points:3}}}
    >
      <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
    </button>`}_tile(e){let t=!!e.lock_reason;return l`<button
      class=${k({tile:!0,off:t})}
      data-id=${e.id}
      style=${t?d:this._color(e)}
      @click=${()=>this._select(e)}
    >
      ${this._icon(e)}
      <span class="name">${e.title}</span>
      ${this._worth(e)}
      ${t?l`<span class="why"
            ><ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}</span
          >`:d}
    </button>`}_ticket(e){let t=!!e.lock_reason,n=this._worth(e);return l`<div data-id=${e.id}>
      <div
        class=${k({ticket:!0,off:t,missed:e.lock_reason==="missed",go:this._stamped===e.id})}
        style=${t?d:this._color(e)}
      >
        <span class="icon">${this._icon(e)}</span>
        <span class="text">
          <b>${e.title}</b>
          ${this._details(e)}
        </span>
        ${t?d:l`<span class="stub">
                ${n===d?l`<ha-icon icon="mdi:check-bold"></ha-icon>`:n}
              </span>
              <button
                class="all"
                aria-label="${this._t("done")}: ${e.title}"
                @click=${()=>this._finish(e)}
              ></button>`}
        ${this._sayTask(e)} ${this._seal()}
      </div>
      ${this._backButton(e)}
    </div>`}_lockIcon(e){return e.lock_reason==="missed"?"mdi:close-thick":e.lock_reason==="dependencies"?"mdi:lock":"mdi:clock-outline"}_note(e){return l`<div class="note" data-id=${e.id}>
      ${this._sayTask(e)}
      ${this._icon(e)}
      <b>${e.title}</b>
      <small
        >${[e.claim_timeout&&this._t("time_left",{time:this._duration(e.claim_timeout)}),e.deadline&&this._t("until",{time:this._time(e.deadline)})].filter(Boolean).join(" · ")}</small
      >
      <button
        class="take"
        ?disabled=${!!e.lock_reason}
        @click=${()=>this._take(e)}>
        ${e.lock_reason?this._why(e):l`${this._t("take")}${e.points?this._amount(e.points):d}`}
      </button>
    </div>`}_bigTicket(e){let t=!!e.lock_reason;return l`<div>
      <div
        class=${k({big:!0,off:t,go:this._stamped===e.id})}
        style=${this._color(e)}
      >
        <div class="picture">${this._icon(e)} ${this._sayTask(e)}</div>
        <h3>${e.title}</h3>
        ${t?d:l`<div class="text">${this._details(e)}</div>`}
        ${this._worth(e)}
        <hr />
        ${t?l`<p class="locked">
              <ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}
            </p>`:l`<button class="press" @click=${()=>this._finish(e)}>
              <ha-icon icon="mdi:stamper"></ha-icon>${this._t("done")}
            </button>`}
        ${this._seal()}
      </div>
      ${this._backButton(e)}
    </div>`}_today({total:e,entries:t}){return t.length?l`<div class="receipt">
      <h3>${this._t("today")}</h3>
      ${v(t,n=>n.id,n=>this._line(n))}
      <div class="sum"><span>${this._t("total")}</span>${this._amount(C(e))}</div>
    </div>`:l`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
      </div>`}_line(e){let t=e.points<0?"deduction":"bonus",n={task:"mdi:check-bold",request:"mdi:hand-heart",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:close-thick",missed:"mdi:close-thick",reversal:"mdi:undo-variant",waiting:"mdi:timer-sand",rejected:"mdi:thumb-down"}[e.type],s={task:void 0,request:void 0,manual:e.title?this._t(t):void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),waiting:this._t("waiting"),rejected:this._t("rejected")}[e.type],a=e.type==="waiting"||!e.points,r=e.title??this._t(t),c=[s,e.note].filter(Boolean).join(": "),h=e.points&&`${a?e.points:C(e.points)} ${this._view.currency.name}`;return l`<div
      class=${k({line:!0,quiet:e.type==="waiting",minus:e.points<0})}
    >
      <time>${this._time(e.at)}</time>
      <ha-icon .icon=${e.icon??n}></ha-icon>
      <span>
        ${r} ${c?l`<small>${c}</small>`:d}
      </span>
      <b
        >${e.points?a?`(${e.points})`:C(e.points):l`<ha-icon
              .icon=${e.type==="task"?"mdi:check-bold":n}
            ></ha-icon>`}</b
      >
      ${this._sayButton(e.id,r,[r,c,h].filter(Boolean).join(". "))}
    </div>`}_dialogTop(e){return l`<div class="top">
      <h3>${e}</h3>
      <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
        <ha-icon icon="mdi:close-thick"></ha-icon>
      </button>
    </div>`}_dialog({task:e,points:t}){let n=e?.title??this._t("what_did_you_do"),s=!e||e.points_mode==="proposal";return l`<dialog
      aria-label=${n}
      @close=${()=>{this._releasePage?.(),this._sheet=void 0}}
    >
      <form @submit=${this._handIn}>
        ${this._dialogTop(n)}
        <textarea
          name="text"
          rows="2"
          maxlength="500"
          ?required=${!e}
          aria-label=${this._t("details")}
          placeholder=${this._t(e?"example_task":"example_request")}
        ></textarea>
        ${s?l`<div class="steps" @mousedown=${this._keepFocus}>
              <button
                type="button"
                aria-label=${this._t("less")}
                @click=${()=>this._setPoints(t-1)}
              >
                <ha-icon icon="mdi:minus-thick"></ha-icon>
              </button>
              <label class="amount">
                <input
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max=${e?.max_points??d}
                  aria-label=${this._view.currency.name}
                  .value=${String(t)}
                  @change=${a=>this._setPoints(Number(a.target.value))}
                /><ha-icon .icon=${this._view.currency.icon}></ha-icon>
              </label>
              <button
                type="button"
                aria-label=${this._t("more")}
                @click=${()=>this._setPoints(t+1)}
              >
                <ha-icon icon="mdi:plus-thick"></ha-icon>
              </button>
            </div>`:d}
        <button class="press" ?disabled=${this._busy}>
          ${this._t("hand_in")}
        </button>
      </form>
    </dialog>`}};var Ve=class extends y{static{this.properties={hass:{attribute:!1},_config:{state:!0}}}setConfig(i){this._config=i}render(){if(!this.hass||!this._config)return d;let i=B(this.hass.language),e=[{name:"device_id",selector:{select:{mode:"dropdown",options:Te(this.hass).map(s=>({value:s.id,label:s.name_by_user??s.name??"?"}))}}},{name:"big_icons",selector:{boolean:{}}},{name:"tts_engine",selector:{entity:{domain:"tts"}}}],t={device_id:i("card_child"),big_icons:i("card_big_icons"),tts_engine:i("card_tts")},n={device_id:i("card_child_help"),tts_engine:i("card_tts_help")};return l`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${e}
      .computeLabel=${s=>t[s.name]}
      .computeHelper=${s=>n[s.name]}
      @value-changed=${s=>{s.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s.detail.value},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};var P="pool",Jt="mdi:clipboard-check-outline",st=8,je=class extends Z{constructor(){super(...arguments);this._command="kinderarbeit/subscribe_parent";this._logOpen=!1;this._shown=st;this._changed={}}static{this.properties={_open:{state:!0},_logOpen:{state:!0},_shown:{state:!0},_changed:{state:!0}}}_approve(e){this._once(async()=>{for(let{id:t,points:n}of e){let s=this._changed[t];if(s===void 0&&n===null){A(this,this._t("points_missing"));continue}await this._call("approve_submission",{submission_id:t,...s!==void 0&&{points:s}})}})}_reject(e,t,{work:n,deadline:s,canRepeat:a,revoke:r}){let c=!!s&&Date.parse(s)<=Date.now();this._sheet={kind:"reject",id:e,title:t,work:n,revoke:r,canRepeat:a,late:c,final:!1}}_tickOff(e){this._once(async()=>{let t=await this._call("submit_task",{task_id:e.id,...e.points_mode==="proposal"&&{points:e.points}},!0);t?.response&&(t.response.status==="pending"&&await this._call("approve_submission",{submission_id:t.response.id}),this._close())})}_delete(e){this._once(async()=>{await this._call("delete_task",{task_id:e.id})&&(this._close(),A(this,this._t("deleted",{title:e.title})))})}_shared(e){let[t,...n]=this._view.children.filter(s=>e.includes(s.device_id)).map(s=>new Map(s.tasks.filter(a=>a.lock_reason!=="missed").map(a=>[a.template??a.id,a.title])));return[...t??[]].filter(([s])=>n.every(a=>a.has(s))).map(([s,a])=>({key:s,title:a}))}_create(e){let{targets:t,template:n,draft:s,again:a}=e;if(!t.length){this._failure=this._t("choose_target");return}let r=t.includes(P),c=r?[]:this._shared(t).map(({key:m})=>m),h=t.length===1?this._view.children.find(m=>m.device_id===t[0])?.tasks:void 0;this._once(async()=>{let m=await this._call("create_task",{...this._taskData({...s,repeatable:s.repeatable&&!r,claim_timeout:r?s.claim_timeout:null,depends_on:s.depends_on.filter(p=>c.includes(p)).map(p=>h?.find(_=>_.template===p)?.id??p)}),...n&&{template:n},...a&&{allow_duplicate:!0},...r?{pool:r}:{device_id:t}},!0);if(m?.response){if(!m.response.created.length){this._failure=this._t("exists",{title:s.title}),this._sheet={...e,again:!0};return}this._close(),A(this,this._t("created",{titles:s.title}))}})}_submitSheet(e){e.preventDefault();let t=this._sheet,n=new FormData(e.target),s=r=>String(n.get(r)??"").trim(),a=(r,c=r)=>s(r)&&{[c]:s(r)};t.kind==="points"?this._finish("add_points",{device_id:t.kid.device_id,points:t.take?-t.points:t.points,reason:s("reason")}):t.kind==="reject"?this._finish("reject_submission",{submission_id:t.id,...a("reason"),...a("deadline","new_deadline"),...t.final&&{final:!0}}):t.kind==="new"?this._create(t):this._finish("update_task",{task_id:t.task.id,deadline:s("deadline")})}_content(e){let t=e.approvals.filter(s=>s.asked),n=t.length;return l`<header>
        <ha-icon icon="mdi:shield-account"></ha-icon>
        <h2>${this._t("parents")}</h2>
        ${n?l`<span class="count">${n}</span>`:d}
      </header>
      <section class="urgent">
        ${n?d:l`<p class="calm">
              <ha-icon icon="mdi:check-circle"></ha-icon>${this._t("nothing_to_do")}
            </p>`}
        ${v(t,({id:s})=>s,s=>this._approval(s))}
        ${n>1?l`<button class="wide" @click=${()=>this._approve(t)}>
              <ha-icon icon="mdi:check-all"></ha-icon>${this._t("approve_all",{n})}
            </button>`:d}
        ${v(e.approvals.filter(s=>!s.asked),({id:s})=>s,s=>this._approval(s))}
      </section>
      <section>
        <h3>${this._t("children")}</h3>
        ${e.children.length?v(e.children,({id:s})=>s,s=>this._kid(s)):l`<p>${this._t("no_children")}</p>`}
        ${e.children.length?l`${this._board(e.pool)}
              <button class="wide" @click=${this._newTask}>
                <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
              </button>`:d}
      </section>
      <section>
        <button
          class="fold"
          aria-expanded=${this._logOpen}
          @click=${()=>{this._logOpen=!this._logOpen,this._shown=st}}
        >
          <h3>${this._t("log")}</h3>
          <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
        </button>
        ${this._logOpen?e.log.length?this._log(e.log):l`<p>${this._t("nothing_yet")}</p>`:d}
      </section>
`}_kidOf(e){return this._view.children.find(t=>t.id===e)}_approval(e){let{id:t,title:n,text:s,points:a,proposed:r,automatic:c,at:h}=e,m=this._kidOf(e.child_id),p=this._changed[t]??a,_=[m?.name,I(this.hass,h),c&&this._t("by_deadline"),a!==null&&(r?this._t("suggested",{n:a}):p!==a&&this._t("original_points",{n:a}))].filter(Boolean);return l`<article>
      ${this._face(m)}
      <div class="what">
        <b>${n}</b>
        <small>${this._tag(e.kind)}${_.join(" · ")}</small>
        ${e.asked?d:l`<small
              ><span class="tag robot"
                ><ha-icon icon="mdi:timer-sand"></ha-icon>${this._t("waits_automation")}</span
              ></small
            >`}
        ${s?l`<q>${s}</q>`:d}
      </div>
      <div class="decide">
        ${this._stepper(p??0,0,g=>{this._changed={...this._changed,[t]:g}})}
        <button
          class="no"
          aria-label="${this._t("reject")}: ${n}"
          @click=${()=>this._reject(t,n,{work:e.kind,deadline:e.deadline,canRepeat:e.can_repeat,revoke:!1})}
        >
          <ha-icon icon="mdi:close-thick"></ha-icon>
        </button>
        <button
          class="yes"
          aria-label="${this._t("approve")}: ${n}"
          @click=${()=>this._approve([e])}
        >
          <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("approve")}
        </button>
      </div>
    </article>`}_toggle(e){this._open=this._open===e?void 0:e}_kid(e){let t=e.progress.filter(a=>a==="done").length,n=e.progress.length,s=this._open===e.id;return l`<div class="kid" style=${U({"--kid":M(e)})}>
      <button class="row" aria-expanded=${s} @click=${()=>this._toggle(e.id)}>
        ${this._face(e)}
        <span class="what">
          <b>${e.name}</b>
          <small>${n?this._t("counts",{done:t,total:n}):this._t("no_tasks")}</small>
          ${n?l`<span class="bar"
                >${[...e.progress].sort((a,r)=>Qt[a]-Qt[r]).map(a=>l`<i class=${a}></i>`)}</span
              >`:d}
        </span>
        <span class=${k({balance:!0,debt:e.balance<0})}
          >${this._amount(D(e.balance))}</span
        >
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${s?this._tasks(e.tasks,e):d}
      <div class="controls">
        <button
          @click=${()=>{this._sheet={kind:"points",kid:e,points:1,take:!1}}}
        >
          <ha-icon icon="mdi:plus-minus-variant"></ha-icon>${this._view.currency.name}
        </button>
      </div>
    </div>`}_newTask(){let{children:e}=this._view;this._sheet={kind:"new",targets:e.length===1?[e[0].device_id]:[],draft:ae}}_board(e){let t=this._open===P;return l`<div class="kid board">
      <button
        class="row"
        aria-expanded=${t}
        ?disabled=${!e.length}
        @click=${()=>this._toggle(P)}
      >
        ${this._face()}
        <span class="what"><b>${this._t("board")}</b></span>
        <span class="balance">${e.length}</span>
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${t?this._tasks(e):d}
    </div>`}_tasks(e,t){return e.length?l`<div class="tasks">
      ${v(e,({id:n})=>n,n=>l`<button
          class=${k({task:!0,off:!!n.lock_reason})}
          @click=${()=>{this._sheet={kind:"task",task:n,kid:t}}}
        >
          <ha-icon .icon=${n.icon??Jt}></ha-icon>
          <span class="what">
            <span>${n.title}</span>
            ${this._facts(n,t)}
          </span>
          ${n.points?this._amount(n.points):d}
        </button>`)}
    </div>`:l`<p class="tasks">${this._t("all_done")}</p>`}_facts(e,t){let n=r=>I(this.hass,r),s=[e.lock_reason==="missed"&&this._t("missed"),e.lock_reason==="dependencies"&&this._t("first",{titles:e.waits_for.join(", ")}),e.lock_reason==="not_yet_available"&&this._t("from",{time:n(e.available_from)}),e.deadline&&e.lock_reason!=="missed"&&this._t("until",{time:n(e.deadline)})].filter(Boolean),a=e.kind==="pool"&&!t?d:this._tag(e.kind);return s.length||a!==d?l`<small>${a}${s.join(" · ")}</small>`:d}_log(e){let t=this.hass,n=e.slice(0,this._shown);return l`${v(n,({id:s})=>s,(s,a)=>l`${a&&ne(t,s.at,n[a-1].at)?d:l`<h4>${this._day(s.at)}</h4>`}${this._line(s)}`)}
    ${e.length>n.length?l`<button
          class="wide"
          @click=${()=>{this._shown+=3*st}}
        >
          ${this._t("show_more")}
        </button>`:d}`}_day(e){let t=this.hass,n=Date.now();return ne(t,e,new Date(n))?this._t("today"):ne(t,e,new Date(n-864e5))?this._t("yesterday"):G(t,e,{weekday:"long",day:"numeric",month:"long"})}_line(e){let t=this._kidOf(e.child_id),n=this._t(e.points<0?"deduction":"bonus"),s={task:void 0,request:void 0,manual:e.title?n:void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),rejected:this._t("rejected")}[e.type],a={task:"mdi:check-bold",request:"mdi:check-bold",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:clock-alert",missed:"mdi:clock-alert",reversal:"mdi:undo-variant",rejected:"mdi:close-thick"}[e.type],c=["task","request","manual"].includes(e.type)&&e.points>=0?"good":"bad",h=[s,e.note].filter(Boolean).join(": ");return l`<div class="line">
      <span class="type ${c}"
        ><ha-icon .icon=${a}></ha-icon
      ></span>
      <span class="what">
        <span>${e.title??n}</span>
        <small class="facts"
          >${this._tag(e.kind)}<span
            >${[t?.name,Xe(this.hass,e.at)].filter(Boolean).join(" · ")}</span
          >${e.actor?this._actor(e.actor,t):d}</small
        >
        ${h?l`<small>${h}</small>`:d}
      </span>
      ${e.points?l`<span class=${k({minus:e.points<0})}
            >${this._amount(C(e.points))}</span
          >`:d}
      ${e.submission_id?l`<button
            class="undo"
            aria-label="${this._t("revoke")}: ${e.title}"
            title=${this._t("revoke")}
            @click=${()=>this._reject(e.submission_id,e.title??"",{work:e.kind,deadline:e.deadline,canRepeat:e.can_repeat,revoke:!0})}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:d}
    </div>`}_actor(e,t){let n=e.type==="user",s=e.name??this._t(n?"someone":e.type),a=n?this._face({...e,name:s}):l`<ha-icon
          .icon=${e.type==="time"?"mdi:clock-outline":"mdi:robot"}
        ></ha-icon>`,r=n&&e.id===t?.id;return l`<span class="actor" role="img" aria-label=${this._t("by",{name:s})}
      >${a}${r?d:s}</span
    >`}_form(e){switch(e.kind){case"points":return this._pointsForm(e);case"new":return this._newForm(e);case"task":return this._taskForm(e);default:return this._rejectForm(e)}}_pointsForm(e){let t=n=>{this._sheet={...e,...n}};return[this._t("points_for",{points:this._view.currency.name,name:e.kid.name}),l`<div class="chips two">
          ${this._choice(this._t("give"),!e.take,()=>t({take:!1}))}
          ${this._choice(this._t("take_away"),e.take,()=>t({take:!0}))}
        </div>
        ${this._stepper(e.points,1,n=>t({points:n}))}
        <div class="chips">
          ${[1,5,10,20].map(n=>this._choice(n,n===e.points,()=>t({points:n})))}
        </div>
        <label
          >${this._t("why")}
          <input
            name="reason"
            maxlength="200"
            required
            pattern=".*\\S.*"
            placeholder=${this._t("example_reason")}
          />
        </label>
        <button class="solid">
          ${this._t("book")}
          ${this._amount(C(e.take?-e.points:e.points))}
        </button>`]}_newForm(e){let{children:t,templates:n}=this._view,{targets:s,draft:a}=e,r=h=>{this._failure=void 0,this._sheet={...e,again:!1,...h}},c=s.filter(h=>h!==P);return[this._t("task_for"),l`<div class="chips" role="group" aria-label=${this._t("whom")}>
          ${t.map(h=>this._choice(l`${this._face(h)}${h.name}`,s.includes(h.device_id),()=>r({targets:Y(c,h.device_id)})))}
          ${this._choice(l`${this._face()}${this._t("board")}`,s.includes(P),()=>r({targets:s.includes(P)?[]:[P]}))}
        </div>
        ${n.length?l`<h4>${this._t("from_template")}</h4>
              <div class="chips scroll">
                ${n.map(({key:h,...m})=>{let p=h===e.template;return this._choice(l`<ha-icon .icon=${m.icon??Jt}></ha-icon>${m.title}`,p,()=>r(p?{template:void 0,draft:ae}:{template:h,draft:m}))})}
              </div>`:d}
        ${this._taskFields(a,h=>r({draft:{...a,...h}}),{after:this._shared(s),pool:s.includes(P),timeout:s.includes(P)})}
        <button class="solid">${this._t(e.again?"create_anyway":"create")}</button>`]}_taskForm({task:e,kid:t}){let n=e.lock_reason==="missed",s=this._view.children.filter(r=>r.id!==t?.id),a=r=>this._finish("assign_task",{task_id:e.id,...r});return[e.title,l`${e.description?l`<p>${e.description}</p>`:d}
        ${this._facts(e,t)}
        ${n?l`<label
                >${this._t("again_until")}<input type="time" name="deadline" required
              /></label>
              <button class="solid">${this._t("reopen")}</button>`:l`${t&&!e.lock_reason?l`<button
                    type="button"
                    class="solid"
                    @click=${()=>this._tickOff(e)}
                  >
                    <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("tick_off")}
                  </button>`:d}
              <h4>${this._t("assign")}</h4>
              <div class="chips">
                ${s.map(r=>l`<button
                    type="button"
                    class="chip"
                    @click=${()=>a({device_id:r.device_id})}
                  >
                    ${this._face(r)}${r.name}
                  </button>`)}
                ${t&&!e.repeatable?l`<button
                      type="button"
                      class="chip"
                      @click=${()=>a({pool:!0})}
                    >
                      ${this._face()}${this._t("board")}
                    </button>`:d}
              </div>`}
        <button type="button" class="wide danger" @click=${()=>this._delete(e)}>
          <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
        </button>`]}_rejectForm(e){let t=h=>l`<button
        type="button"
        class="chip"
        @click=${()=>{this.renderRoot.querySelector("[name=reason]").value=h}}
      >
        ${h}
      </button>`,n=e.work==="extra",s=e.canRepeat&&!e.final,a=h=>{this._sheet={...e,final:h}},r=n?s?["say_more","too_many"]:["goes_without_saying","not_agreed"]:s?["not_good","do_again"]:["not_done","too_long"],c=s?"give_back_to_child":e.revoke?"revoke":"reject";return[this._t(s?"reject_title":"reject_final_title",{title:e.title}),l`${e.canRepeat?l`<div class="chips two">
              ${this._choice(this._t(n?"rework":"back_to_child"),s,()=>a(!1))}
              ${this._choice(this._t("no_second_try"),!s,()=>a(!0))}
            </div>`:d}
        <label
          >${this._t(s?n?"rework_why":"reject_why":"reason")}<input name="reason" maxlength="200" />
        </label>
        <div class="chips">
          ${r.map(h=>t(this._t(h)))}
        </div>
        ${s&&!n?l`<label
              >${this._t(e.late?"deadline_needed":"again_until")}
              <input type="time" name="deadline" ?required=${e.late} />
            </label>`:d}
        ${e.canRepeat&&!s&&!n?l`<small>${this._t("final_hint")}</small>`:d}
        <button class=${s?"solid":"solid danger"}>${this._t(c)}</button>`]}},Qt={done:0,missed:1,open:2};var re=navigator.language.startsWith("de");customElements.get("kinderarbeit-child-card-editor")||customElements.define("kinderarbeit-child-card-editor",Ve);Ae({type:"kinderarbeit-child-card",name:"Kinderarbeit",description:re?"Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag.":"A child's punch card: tasks, notice board and the day.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},Oe);Ae({type:"kinderarbeit-parent-card",name:re?"Kinderarbeit für Eltern":"Kinderarbeit for parents",description:re?"Freigaben, alle Kinder auf einen Blick und was passiert ist.":"Approvals, all children at a glance and what happened.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},je);Ae({type:"kinderarbeit-admin-card",name:re?"Kinderarbeit Verwaltung":"Kinderarbeit setup",description:re?"Kinder, Vorlagen und Gruppen einrichten.":"Set up children, templates and groups.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},Be);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
lit-html/directive.js:
lit-html/directives/repeat.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
lit-html/directives/live.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/style-map.js:
lit-html/directives/class-map.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
