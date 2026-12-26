var ue=globalThis,me=ue.ShadowRoot&&(ue.ShadyCSS===void 0||ue.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ze=Symbol(),_t=new WeakMap,te=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==Ze)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(me&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=_t.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&_t.set(e,i))}return i}toString(){return this.cssText}},ft=o=>new te(typeof o=="string"?o:o+"",void 0,Ze),k=(o,...i)=>{let e=o.length===1?o[0]:i.reduce((t,n,s)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+o[s+1],o[0]);return new te(e,o,Ze)},gt=(o,i)=>{if(me)o.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),n=ue.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,o.appendChild(t)}},Ye=me?o=>o:o=>o instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return ft(e)})(o):o;var{is:pi,defineProperty:ui,getOwnPropertyDescriptor:mi,getOwnPropertyNames:_i,getOwnPropertySymbols:fi,getPrototypeOf:gi}=Object,_e=globalThis,bt=_e.trustedTypes,bi=bt?bt.emptyScript:"",vi=_e.reactiveElementPolyfillSupport,ie=(o,i)=>o,Je={toAttribute(o,i){switch(i){case Boolean:o=o?bi:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,i){let e=o;switch(i){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},yt=(o,i)=>!pi(o,i),vt={attribute:!0,type:String,converter:Je,reflect:!1,useDefault:!1,hasChanged:yt};Symbol.metadata??=Symbol("metadata"),_e.litPropertyMetadata??=new WeakMap;var C=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=vt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(i,t,e);n!==void 0&&ui(this.prototype,i,n)}}static getPropertyDescriptor(i,e,t){let{get:n,set:s}=mi(this.prototype,i)??{get(){return this[e]},set(a){this[e]=a}};return{get:n,set(a){let r=n?.call(this);s?.call(this,a),this.requestUpdate(i,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??vt}static _$Ei(){if(this.hasOwnProperty(ie("elementProperties")))return;let i=gi(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(ie("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie("properties"))){let e=this.properties,t=[..._i(e),...fi(e)];for(let n of t)this.createProperty(n,e[n])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let n of t)e.unshift(Ye(n))}else i!==void 0&&e.push(Ye(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return gt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,t);if(n!==void 0&&t.reflect===!0){let s=(t.converter?.toAttribute!==void 0?t.converter:Je).toAttribute(e,t.type);this._$Em=i,s==null?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(i,e){let t=this.constructor,n=t._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let s=t.getPropertyOptions(n),a=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Je;this._$Em=n;let r=a.fromAttribute(e,s.type);this[n]=r??this._$Ej?.get(n)??r,this._$Em=null}}requestUpdate(i,e,t,n=!1,s){if(i!==void 0){let a=this.constructor;if(n===!1&&(s=this[i]),t??=a.getPropertyOptions(i),!((t.hasChanged??yt)(s,e)||t.useDefault&&t.reflect&&s===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:n,wrapped:s},a){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??e??this[i]),s!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,s]of this._$Ep)this[n]=s;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,s]of t){let{wrapped:a}=s,r=this[n];a!==!0||this._$AL.has(n)||r===void 0||this.C(n,void 0,s,r)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[ie("elementProperties")]=new Map,C[ie("finalized")]=new Map,vi?.({ReactiveElement:C}),(_e.reactiveElementVersions??=[]).push("2.1.2");var Xe=globalThis,xt=o=>o,fe=Xe.trustedTypes,$t=fe?fe.createPolicy("lit-html",{createHTML:o=>o}):void 0,et="$lit$",P=`lit$${Math.random().toFixed(9).slice(2)}$`,tt="?"+P,yi=`<${tt}>`,H=document,se=()=>H.createComment(""),oe=o=>o===null||typeof o!="object"&&typeof o!="function",it=Array.isArray,Et=o=>it(o)||typeof o?.[Symbol.iterator]=="function",Qe=`[ 	
\f\r]`,ne=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,kt=/-->/g,wt=/>/g,L=RegExp(`>|${Qe}(?:([^\\s"'>=/]+)(${Qe}*=${Qe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Tt=/'/g,At=/"/g,Ct=/^(?:script|style|textarea|title)$/i,nt=o=>(i,...e)=>({_$litType$:o,strings:i,values:e}),l=nt(1),Gi=nt(2),Zi=nt(3),v=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),St=new WeakMap,V=H.createTreeWalker(H,129);function Pt(o,i){if(!it(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return $t!==void 0?$t.createHTML(i):i}var Rt=(o,i)=>{let e=o.length-1,t=[],n,s=i===2?"<svg>":i===3?"<math>":"",a=ne;for(let r=0;r<e;r++){let c=o[r],h,u,d=-1,_=0;for(;_<c.length&&(a.lastIndex=_,u=a.exec(c),u!==null);)_=a.lastIndex,a===ne?u[1]==="!--"?a=kt:u[1]!==void 0?a=wt:u[2]!==void 0?(Ct.test(u[2])&&(n=RegExp("</"+u[2],"g")),a=L):u[3]!==void 0&&(a=L):a===L?u[0]===">"?(a=n??ne,d=-1):u[1]===void 0?d=-2:(d=a.lastIndex-u[2].length,h=u[1],a=u[3]===void 0?L:u[3]==='"'?At:Tt):a===At||a===Tt?a=L:a===kt||a===wt?a=ne:(a=L,n=void 0);let f=a===L&&o[r+1].startsWith("/>")?" ":"";s+=a===ne?c+yi:d>=0?(t.push(h),c.slice(0,d)+et+c.slice(d)+P+f):c+P+(d===-2?r:f)}return[Pt(o,s+(o[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},ae=class o{constructor({strings:i,_$litType$:e},t){let n;this.parts=[];let s=0,a=0,r=i.length-1,c=this.parts,[h,u]=Rt(i,e);if(this.el=o.createElement(h,t),V.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(n=V.nextNode())!==null&&c.length<r;){if(n.nodeType===1){if(n.hasAttributes())for(let d of n.getAttributeNames())if(d.endsWith(et)){let _=u[a++],f=n.getAttribute(d).split(P),m=/([.?@])?(.*)/.exec(_);c.push({type:1,index:s,name:m[2],strings:f,ctor:m[1]==="."?be:m[1]==="?"?ve:m[1]==="@"?ye:I}),n.removeAttribute(d)}else d.startsWith(P)&&(c.push({type:6,index:s}),n.removeAttribute(d));if(Ct.test(n.tagName)){let d=n.textContent.split(P),_=d.length-1;if(_>0){n.textContent=fe?fe.emptyScript:"";for(let f=0;f<_;f++)n.append(d[f],se()),V.nextNode(),c.push({type:2,index:++s});n.append(d[_],se())}}}else if(n.nodeType===8)if(n.data===tt)c.push({type:2,index:s});else{let d=-1;for(;(d=n.data.indexOf(P,d+1))!==-1;)c.push({type:7,index:s}),d+=P.length-1}s++}}static createElement(i,e){let t=H.createElement("template");return t.innerHTML=i,t}};function F(o,i,e=o,t){if(i===v)return i;let n=t!==void 0?e._$Co?.[t]:e._$Cl,s=oe(i)?void 0:i._$litDirective$;return n?.constructor!==s&&(n?._$AO?.(!1),s===void 0?n=void 0:(n=new s(o),n._$AT(o,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(i=F(o,n._$AS(o,i.values),n,t)),i}var ge=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,n=(i?.creationScope??H).importNode(e,!0);V.currentNode=n;let s=V.nextNode(),a=0,r=0,c=t[0];for(;c!==void 0;){if(a===c.index){let h;c.type===2?h=new W(s,s.nextSibling,this,i):c.type===1?h=new c.ctor(s,c.name,c.strings,this,i):c.type===6&&(h=new xe(s,this,i)),this._$AV.push(h),c=t[++r]}a!==c?.index&&(s=V.nextNode(),a++)}return V.currentNode=H,n}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},W=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=F(this,i,e),oe(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==v&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Et(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&oe(this._$AH)?this._$AA.nextSibling.data=i:this.T(H.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,n=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=ae.createElement(Pt(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let s=new ge(n,this),a=s.u(this.options);s.p(e),this.T(a),this._$AH=s}}_$AC(i){let e=St.get(i.strings);return e===void 0&&St.set(i.strings,e=new ae(i)),e}k(i){it(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let s of i)n===e.length?e.push(t=new o(this.O(se()),this.O(se()),this,this.options)):t=e[n],t._$AI(s),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=xt(i).nextSibling;xt(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,n,s){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=n,this.options=s,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,n){let s=this.strings,a=!1;if(s===void 0)i=F(this,i,e,0),a=!oe(i)||i!==this._$AH&&i!==v,a&&(this._$AH=i);else{let r=i,c,h;for(i=s[0],c=0;c<s.length-1;c++)h=F(this,r[t+c],e,c),h===v&&(h=this._$AH[c]),a||=!oe(h)||h!==this._$AH[c],h===p?i=p:i!==p&&(i+=(h??"")+s[c+1]),this._$AH[c]=h}a&&!n&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},be=class extends I{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},ve=class extends I{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},ye=class extends I{constructor(i,e,t,n,s){super(i,e,t,n,s),this.type=5}_$AI(i,e=this){if((i=F(this,i,e,0)??p)===v)return;let t=this._$AH,n=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,s=i!==p&&(t===p||n);n&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},xe=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){F(this,i)}},zt={M:et,P,A:tt,C:1,L:Rt,R:ge,D:Et,V:F,I:W,H:I,N:ve,U:ye,B:be,F:xe},xi=Xe.litHtmlPolyfillSupport;xi?.(ae,W),(Xe.litHtmlVersions??=[]).push("3.3.3");var Mt=(o,i,e)=>{let t=e?.renderBefore??i,n=t._$litPart$;if(n===void 0){let s=e?.renderBefore??null;t._$litPart$=n=new W(i.insertBefore(se(),s),s,void 0,e??{})}return n._$AI(o),n};var st=globalThis,y=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Mt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return v}};y._$litElement$=!0,y.finalized=!0,st.litElementHydrateSupport?.({LitElement:y});var $i=st.litElementPolyfillSupport;$i?.({LitElement:y});(st.litElementVersions??=[]).push("4.2.2");var x={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},B=o=>(...i)=>({_$litDirective$:o,values:i}),A=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,e,t){this._$Ct=i,this._$AM=e,this._$Ci=t}_$AS(i,e){return this.update(i,e)}update(i,e){return this.render(...e)}};var{I:ki}=zt,Bt=o=>o;var Dt=o=>o.strings===void 0,Ot=()=>document.createComment(""),G=(o,i,e)=>{let t=o._$AA.parentNode,n=i===void 0?o._$AB:i._$AA;if(e===void 0){let s=t.insertBefore(Ot(),n),a=t.insertBefore(Ot(),n);e=new ki(s,a,o,o.options)}else{let s=e._$AB.nextSibling,a=e._$AM,r=a!==o;if(r){let c;e._$AQ?.(o),e._$AM=o,e._$AP!==void 0&&(c=o._$AU)!==a._$AU&&e._$AP(c)}if(s!==n||r){let c=e._$AA;for(;c!==s;){let h=Bt(c).nextSibling;Bt(t).insertBefore(c,n),c=h}}}return e},O=(o,i,e=o)=>(o._$AI(i,e),o),wi={},$e=(o,i=wi)=>o._$AH=i,jt=o=>o._$AH,ke=o=>{o._$AR(),o._$AA.remove()};var Nt=(o,i,e)=>{let t=new Map;for(let n=i;n<=e;n++)t.set(o[n],n);return t},b=B(class extends A{constructor(o){if(super(o),o.type!==x.CHILD)throw Error("repeat() can only be used in text expressions")}dt(o,i,e){let t;e===void 0?e=i:i!==void 0&&(t=i);let n=[],s=[],a=0;for(let r of o)n[a]=t?t(r,a):a,s[a]=e(r,a),a++;return{values:s,keys:n}}render(o,i,e){return this.dt(o,i,e).values}update(o,[i,e,t]){let n=jt(o),{values:s,keys:a}=this.dt(i,e,t);if(!Array.isArray(n))return this.ut=a,s;let r=this.ut??=[],c=[],h,u,d=0,_=n.length-1,f=0,m=s.length-1;for(;d<=_&&f<=m;)if(n[d]===null)d++;else if(n[_]===null)_--;else if(r[d]===a[f])c[f]=O(n[d],s[f]),d++,f++;else if(r[_]===a[m])c[m]=O(n[_],s[m]),_--,m--;else if(r[d]===a[m])c[m]=O(n[d],s[m]),G(o,c[m+1],n[d]),d++,m--;else if(r[_]===a[f])c[f]=O(n[_],s[f]),G(o,n[d],n[_]),_--,f++;else if(h===void 0&&(h=Nt(a,f,m),u=Nt(r,d,_)),h.has(r[d]))if(h.has(r[_])){let g=u.get(a[f]),E=g!==void 0?n[g]:null;if(E===null){let pe=G(o,n[d]);O(pe,s[f]),c[f]=pe}else c[f]=O(E,s[f]),G(o,n[d],E),n[g]=null;f++}else ke(n[_]),_--;else ke(n[d]),d++;for(;f<=m;){let g=G(o,c[m+1]);O(g,s[f]),c[f++]=g}for(;d<=_;){let g=n[d++];g!==null&&ke(g)}return this.ut=a,$e(o,c),v}});var Lt=k`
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
`;var Z=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,we=class{constructor(i){this._host=i;i.addController(this)}_elements(){return[...this._host.renderRoot?.querySelectorAll("[data-id]")??[]]}hostUpdate(){this._before=new Map(this._elements().map(i=>[i.dataset.id,i.getBoundingClientRect()]))}hostUpdated(){let i=this._before;if(!(!i?.size||Z()))for(let e of this._elements()){let t=i.get(e.dataset.id);if(!t){e.animate([{scale:.6,opacity:0},{scale:1,opacity:1}],{duration:320,easing:"cubic-bezier(.3,1.6,.5,1)"});continue}let n=e.getBoundingClientRect(),s=t.left-n.left,a=t.top-n.top;Math.abs(s)+Math.abs(a)<1||e.animate([{translate:`${s}px ${a}px`},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.3,1.4,.5,1)"})}}};var ot=["#f7c325","#ff7b6e","#f7f1e3","#5b95f5","#4fbf80"],Vt=["#f7c325","#ffe07a","#ffffff"],Ht="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",Ti="M13.16,12.74L14,14H12.5C12.35,16.71 12,19.41 11.5,22.08L10.5,21.92C11,19.3 11.34,16.66 11.5,14H10L10.84,12.74C8.64,11.79 7,8.36 7,6A5,5 0 0,1 12,1A5,5 0 0,1 17,6C17,8.36 15.36,11.79 13.16,12.74Z",w=(o,i)=>o+Math.random()*(i-o),Te=(o,i)=>o[i%o.length],Ae=(o,i)=>Array.from({length:o},(e,t)=>i(t)),It=(o,i)=>({x:o,y:i,dx:w(-7.5,7.5),dy:w(-19,-3),gravity:.5,life:95,turn:w(0,6),spin:.14});function Ft(o,i,e,t,n){let s=new Path2D(t);return Ae(e,a=>({...It(o,i),shape:s,size:w(.8,1.8),color:Te(n,a)}))}function Ai(){return[0,1,2,3].flatMap(o=>{let i=innerWidth*w(.15,.85),e=innerHeight*w(.12,.5);return Ae(44,t=>{let n=t/44*2*Math.PI,s=w(3,7);return{x:i,y:e,dx:Math.cos(n)*s,dy:Math.sin(n)*s,gravity:.06,drag:.96,life:62,delay:o*13,shape:"spark",color:Te(ot,o)}})})}function Si(){let o=new Path2D(Ti);return Ae(16,i=>({x:innerWidth*Math.random(),y:innerHeight+w(40,260),dx:w(-.6,.6),dy:w(-10,-6),life:190,shape:o,size:w(2.2,3.6),color:Te(ot,i)}))}function Ei(o,i,e,t){switch(o){case"none":return[];case"stars":return Ft(i,e,45,Ht,Vt);case"currency":return Ft(i,e,30,t??Ht,Vt.slice(0,1));case"fireworks":return Ai();case"balloons":return Si();default:return Ae(90,n=>({...It(i,e),color:Te(ot,n)}))}}function Ci(o,i){let{shape:e,size:t=1}=i;o.save(),o.translate(i.x,i.y),o.rotate(i.turn??0),o.globalAlpha=Math.min(1,i.life/25),o.fillStyle=i.color,e==="spark"?(o.beginPath(),o.arc(0,0,3.4,0,2*Math.PI),o.fill()):e?(o.scale(t,t),o.translate(-12,-12),o.fill(e)):o.fillRect(-6,-3.5,12,7),o.restore()}function Se(o,i,e){if(Z())return;let t=i.getBoundingClientRect(),n=Ei(o,t.x+t.width/2,t.y+t.height/2,e);if(!n.length)return;let s=document.createElement("canvas");s.width=innerWidth,s.height=innerHeight,s.style.cssText="position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999",s.popover="manual",document.body.append(s),s.showPopover?.();let a=s.getContext("2d"),r,c=h=>{let u=Math.min((h-(r??h))/16.7,3);r=h,a.clearRect(0,0,s.width,s.height);for(let d of n){if(d.delay&&d.delay>0){d.delay-=u;continue}let _=(d.drag??1)**u;d.life-=u,d.dx*=_,d.dy=d.dy*_+(d.gravity??0)*u,d.x+=d.dx*u,d.y+=d.dy*u,d.turn=(d.turn??0)+(d.spin??0)*u,d.life>0&&Ci(a,d)}n=n.filter(d=>d.life>0),n.length?requestAnimationFrame(c):s.remove()};requestAnimationFrame(c)}var at=["#10645f","#24479f","#8a3b1f","#6a2f7d","#7a2741","#3d5a1e"];function J(o,i){let e=0;for(let t of o)e=e*31+t.codePointAt(0)>>>0;return i[e%i.length]}function D(o){return o.color||J(o.id,at)}function Ee(o){return[...o][0]?.toUpperCase()}function Y({language:o,config:i},e,t){return new Date(e).toLocaleString(o,{...t,timeZone:i.time_zone})}function re(o,i,e){let t={day:"numeric",month:"numeric",year:"numeric"};return Y(o,i,t)===Y(o,e,t)}function rt(o,i){return Y(o,i,{hour:"numeric",minute:"2-digit"})}function j(o,i){let e=rt(o,i);return re(o,i,new Date)?e:`${Y(o,i,{day:"numeric",month:"numeric"})} ${e}`}function R(o){return o<0?`−${-o}`:String(o)}function z(o){return o>0?`+${o}`:R(o)}function Ce(o,i){customElements.get(o.type)||(customElements.define(o.type,i),(window.customCards??=[]).push(o))}function Pe(o){return Object.values(o.devices??{}).filter(i=>!!i?.identifiers.some(([e,t])=>e==="kinderarbeit"&&t!==i.primary_config_entry))}async function Kt(){if(customElements.get("ha-icon-picker")&&customElements.get("ha-form"))return;await(await(await window.loadCardHelpers?.())?.createCardElement({type:"button"}))?.constructor?.getConfigElement?.()}function le(o){return o&&typeof o=="object"&&"message"in o?String(o.message):String(o)}async function Re(o,i){let{translation_domain:e,translation_key:t,translation_placeholders:n}=i??{};if(e&&t&&o.loadBackendTranslation){let a=(await o.loadBackendTranslation("exceptions",e).catch(()=>{}))?.(`component.${e}.exceptions.${t}.message`,n);if(a)return a}return le(i)}function ze(){let{style:o}=document.documentElement,i=o.overflow;return o.overflow="hidden",()=>{o.overflow=i}}function S(o,i){o.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:i},bubbles:!0,composed:!0}))}function Me(o){return o.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("path")?.getAttribute("d")??void 0}var Q=k`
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
  .marks {
    --mark-open: var(--soft);
    --mark-done: var(--good);
    --mark-missed: var(--bad);
  }
  .proof {
    flex: 1 1 100%;
    padding: 0;
    border-radius: 10px;
  }
  .proof kinderarbeit-photo {
    height: 180px;
    border-radius: 10px;
    object-fit: cover;
  }
  .full {
    min-height: 200px;
    border-radius: 10px;
    object-fit: contain;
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
`;var K=512;async function qt(o,i){let e=await createImageBitmap(i,{imageOrientation:"from-image"}),t=Math.min(e.width,e.height),n=document.createElement("canvas");n.width=n.height=K;let s=n.getContext("2d");s.fillStyle="#fff",s.fillRect(0,0,K,K),s.drawImage(e,(e.width-t)/2,(e.height-t)/2,t,t,0,0,K,K),e.close();let a=await new Promise(u=>n.toBlob(u,"image/jpeg",.85)),r=new FormData;r.append("file",a,"child.jpg");let c=await o.fetchWithAuth("/api/image/upload",{method:"POST",body:r});if(!c.ok)throw new Error(c.statusText);let{id:h}=await c.json();return`/api/image/serve/${h}/${K}x${K}`}var Pi=1600;async function Ut(o){let i=await createImageBitmap(o,{imageOrientation:"from-image"}),e=Math.min(1,Pi/Math.max(i.width,i.height)),t=document.createElement("canvas");return t.width=Math.round(i.width*e),t.height=Math.round(i.height*e),t.getContext("2d").drawImage(i,0,0,t.width,t.height),i.close(),new Promise((n,s)=>t.toBlob(a=>a?n(a):s(new Error("The photo is empty")),"image/jpeg",.8))}async function Wt(o,i){let e=new FormData;e.append("file",i,"photo.jpg");let t=await o.fetchWithAuth("/api/file_upload",{method:"POST",body:e});if(!t.ok)throw new Error(t.statusText);return(await t.json()).file_id}var Be=class extends y{constructor(){super(...arguments);this.path="";this.alt="";this._failed=!1}static{this.styles=k`
    :host {
      display: block;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: inherit;
      border-radius: inherit;
    }
    ha-icon {
      display: grid;
      place-items: center;
      height: 100%;
      min-height: 60px;
      opacity: 0.6;
    }
  `}static{this.properties={path:{},alt:{},hass:{attribute:!1},_signed:{state:!0},_failed:{state:!0}}}willUpdate(e){e.has("path")&&this._sign(this.path)}async _sign(e){this._signed=void 0,this._failed=!1;try{let t=await this.hass.connection.sendMessagePromise({type:"auth/sign_path",path:e,expires:3600});this.path===e&&(this._signed=t.path)}catch{this._failed=!0}}render(){return this._failed?l`<ha-icon icon="mdi:image-off"></ha-icon>`:this._signed?l`<img
          src=${this._signed}
          alt=${this.alt}
          @error=${()=>{this._failed=!0}}
        />`:p}};var ce,lt;async function Gt(){if(ce??=new AudioContext,await Promise.race([ce.resume(),new Promise(o=>setTimeout(o,500))]),ce.state!=="running")throw new Error(`Audio ${ce.state}`);return ce}var ct=class{constructor(i){this._audio=i;this._now=i.currentTime,this._out=new DynamicsCompressorNode(i),this._out.connect(i.destination),this._noise=i.createBuffer(1,i.sampleRate*2,i.sampleRate);let e=this._noise.getChannelData(0);for(let t=0;t<e.length;t++)e[t]=Math.random()*2-1}_envelope(i,e,t,n){let s=this._audio.createGain();return s.gain.setValueAtTime(1e-4,i),s.gain.exponentialRampToValueAtTime(e,i+t),s.gain.exponentialRampToValueAtTime(1e-4,i+t+n),s.connect(this._out),s}tone(i,e,t,{type:n="triangle",volume:s=.3,attack:a=.01,to:r}={}){let c=this._now+e,h=this._audio.createOscillator();h.type=n,h.frequency.setValueAtTime(i,c),r&&h.frequency.exponentialRampToValueAtTime(r,c+t),h.connect(this._envelope(c,s,a,t)),h.start(c),h.stop(c+a+t+.05)}noise(i,e,{frequency:t,q:n=.8,volume:s=.5,filter:a="bandpass",to:r}){let c=this._now+i,h=new AudioBufferSourceNode(this._audio,{buffer:this._noise}),u=this._audio.createBiquadFilter();u.type=a,u.Q.value=n,u.frequency.setValueAtTime(t,c),r&&u.frequency.exponentialRampToValueAtTime(r,c+e),h.connect(u).connect(this._envelope(c,s,.002,e)),h.start(c,Math.random()),h.stop(c+e+.05)}bell(i,e,t=.7,n=.2){[1,2.76,5.4].forEach((s,a)=>this.tone(i*s,e,t/(a+1),{type:"sine",volume:n/(a*2+1)}))}brass(i,e,t){for(let n of i)this.tone(n,e,t,{type:"sawtooth",volume:.09,attack:.025}),this.tone(n*1.004,e,t,{type:"square",volume:.04,attack:.025})}claps(i,e){for(let t=0;t<i;t++){let n=Math.random()**.8*e;this.noise(n,.03+Math.random()*.03,{frequency:900+Math.random()*1300,q:1.4,volume:.5*(1-n/(e*1.2))})}}},Oe={cannon:{done:o=>{o.noise(0,.16,{frequency:900,to:200,volume:1.4,q:.5}),o.tone(260,0,.14,{type:"sine",volume:.9,to:60,attack:.002});for(let i=0;i<14;i++)o.bell(1300+Math.random()*2200,.12+i*.055+Math.random()*.03,.35,.09)},small:o=>{o.noise(0,.07,{frequency:1400,to:500,volume:.8}),[1568,2093,2637].forEach((i,e)=>o.bell(i,.06+e*.06,.3,.1))}},fanfare:{done:o=>{for(let i of[0,.15,.3])o.brass([392,523],i,.12);o.brass([523,659,784],.45,.75),o.noise(.45,.6,{frequency:7e3,filter:"highpass",volume:.12})},small:o=>{o.brass([392,523],0,.1),o.brass([523,659],.13,.3)}},level_up:{done:o=>[523,659,784,1047,784,1047,1319].forEach((i,e)=>o.tone(i,e*.075,e===6?.4:.09,{type:"square",volume:.22,attack:.004})),small:o=>[988,1319].forEach((i,e)=>o.tone(i,e*.08,e?.3:.08,{type:"square",volume:.2,attack:.004}))},cash_register:{done:o=>{o.noise(0,.05,{frequency:2500,volume:.8}),o.noise(.09,.05,{frequency:3200,volume:.7}),o.bell(1568,.17,1.1,.28),o.bell(2093,.2,1.1,.24)},small:o=>o.bell(2093,0,.6,.24)},applause:{done:o=>{o.claps(110,1.5);for(let i of[0,.12])o.tone(700,i,.35,{type:"sine",volume:.05,to:1500})},small:o=>o.claps(18,.4)},magic:{done:o=>[0,2,4,7,9,12,14,16,19,21,24].forEach((i,e)=>o.bell(784*2**(i/12),e*.05,.7,.13)),small:o=>[12,16,19,24].forEach((i,e)=>o.bell(784*2**(i/12),e*.05,.5,.12))},chime:{done:o=>[659,880,1318].forEach((i,e)=>o.tone(i,e*.09,.3)),small:o=>[880,1175].forEach((i,e)=>o.tone(i,e*.09,.3))},none:{done:()=>{},small:()=>{}}};function dt(o){Gt().then(i=>o(new ct(i)),()=>{})}function X(o){dt((Oe[o]??Oe.cannon).done)}function ht(o){dt((Oe[o]??Oe.cannon).small)}function Zt(){navigator.vibrate?.(40),dt(o=>{o.tone(170,0,.16,{type:"sine",volume:.9,to:45,attack:.002}),o.noise(0,.06,{frequency:500,volume:.6})})}async function Yt(o,i,e,t){let n=await Gt(),{path:s}=await o.callApi("POST","tts_get_url",{engine_id:i.engine_id,language:i.language??void 0,message:e}),a=await fetch(s);if(!a.ok)throw new Error(`TTS ${a.status}`);let r=await n.decodeAudioData(await a.arrayBuffer());if(!t())return;De();let c=lt=n.createBufferSource();c.buffer=r,c.connect(n.destination),await new Promise(h=>{c.onended=()=>h(),c.start()})}function De(){lt?.stop(),lt=void 0}var q=B(class extends A{constructor(o){if(super(o),o.type!==x.PROPERTY&&o.type!==x.ATTRIBUTE&&o.type!==x.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Dt(o))throw Error("`live` bindings can only contain a single expression")}render(o){return o}update(o,[i]){if(i===v||i===p)return i;let e=o.element,t=o.name;if(o.type===x.PROPERTY){if(i===e[t])return v}else if(o.type===x.BOOLEAN_ATTRIBUTE){if(!!i===e.hasAttribute(t))return v}else if(o.type===x.ATTRIBUTE&&e.getAttribute(t)===i+"")return v;return $e(o),i}});var Jt="important",Ri=" !"+Jt,T=B(class extends A{constructor(o){if(super(o),o.type!==x.ATTRIBUTE||o.name!=="style"||o.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(o){return Object.keys(o).reduce((i,e)=>{let t=o[e];return t==null?i:i+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${t};`},"")}update(o,[i]){let{style:e}=o.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(i)),this.render(i);for(let t of this.ft)i[t]==null&&(this.ft.delete(t),t.includes("-")?e.removeProperty(t):e[t]=null);for(let t in i){let n=i[t];if(n!=null){this.ft.add(t);let s=typeof n=="string"&&n.endsWith(Ri);t.includes("-")||s?e.setProperty(t,s?n.slice(0,-11):n,s?Jt:""):e[t]=n}}return v}});var zi={tasks:"Tasks",today:"Today",must:"Must do",until:"until {time}",from:"from {time}",first:"First: {titles}",missed:"Missed",again:"Once more",you_propose:"you propose",board:"Notice board",take:"I'll do it",time_left:"{time} to do it",hours:"{n} h",minutes:"{n} min",give_back:"Give back",locked:"Not now",all_done:"All done!",add:"I did something else",what_did_you_do:"What did you do?",details:"Tell us more",example_request:"e.g. helped grandma",example_task:"e.g. maths, page 14",hand_in:"Hand in",done:"Done",close:"Close",more:"more",less:"less",read_aloud:"Read aloud: {title}",waiting:"waiting for your parents",rejected:"not accepted",taken_back:"taken back",bonus:"Bonus",deduction:"Deduction",total:"Today's total",nothing_yet:"Nothing has happened yet",loading:"Loading …",choose_child:"Choose a child in the settings of this card.",child_gone:"This child is no longer available.",not_allowed:"You can't see this. Link your user to a child, or have it added as a parent in the options of Kinderarbeit.",no_voice:"The chosen voice isn't available.",voice_failed:"Reading aloud doesn't work right now.",card_child:"Child",card_child_help:"Not needed on a child's own device: they see themselves.",card_big_icons:"Big icons",card_tts:"Voice (optional)",card_tts_help:"With a voice, everything gets a button that reads it aloud.",parents:"Parents",nothing_to_do:"Nothing waits for you",approve:"Approve",approve_all:"Approve all {n}",reject:"Reject",points_missing:"Please set the points first.",by_deadline:"handed in automatically",suggested:"suggests {n}",original_points:"instead of {n}",children:"Children",no_children:"No children yet. Add them with the setup card.",no_children_yet:"No children yet.",no_tasks:"Nothing to do today",points:"Points",new_task:"New task",log:"Activity",show_more:"Show more",yesterday:"Yesterday",give:"Give",take_away:"Take away",reason:"Reason (optional)",example_reason:"e.g. set the table without being asked",book:"Book",points_for:"{points} for {name}",task_for:"New task",whom:"For whom?",from_template:"From a template",title:"What is to be done?",create:"Create",created:"Created: {titles}",exists:"{title} already exists today.",reject_title:"Not yet: {title}",give_back_to_child:"Give back to child",back_to_child:"Do it again",no_second_try:"Reject for good",reject_final_title:"Reject: {title}",deadline_needed:"New deadline (the old one has passed)",kind_mandatory:"Must",kind_pool:"Board",kind_extra:"Extra",by:"by {name}",automation:"Automation",time:"Automatic",someone:"Unknown user",rework:"Change it",rework_why:"What should be different? (optional)",say_more:"Please tell us more",too_many:"That's too many points",goes_without_saying:"That goes without saying",not_agreed:"That wasn't agreed",not_done:"Not done",too_long:"Took too long",final_hint:"There is no second try. The task counts as missed.",reject_why:"What is missing? (optional)",again_until:"New deadline (optional)",revoke:"Take back approval",not_good:"Not quite done yet",do_again:"Please do it again",tick_off:"Tick off as done",delete:"Delete",assign:"Give to",reopen:"Open again",waits_automation:"Waiting for automation",deleted:"Deleted: {title}",icon:"Icon",setup:"Setup",templates:"Templates",groups:"Groups",add_child:"Add child",add_template:"New template",add_group:"New group",no_templates:"Templates are tasks that come up again and again. Parents create them with a tap, automations by their key.",no_groups:"A group creates several tasks at once, like everything for a school morning.",group_needs_templates:"Create a template first. A group consists of templates.",save:"Save",name:"Name",person:"User in Home Assistant",nobody:"None",person_hint:"Needed for the child to use its card on its own device. Only persons with a login are listed.",linked:"Linked to {name}",not_linked:"Without a login",picture:"Picture",choose_photo:"Choose photo",from_person:"From the person",remove:"Remove",photo_failed:"This picture can't be used.",color:"Color",own_color:"Own color",sound:"Sound",confetti:"Confetti",sound_cannon:"Confetti cannon",sound_fanfare:"Fanfare",sound_level_up:"Level up",sound_cash_register:"Cash register",sound_applause:"Applause",sound_magic:"Magic wand",sound_chime:"Chime",sound_none:"Only the stamp",confetti_paper:"Paper",confetti_stars:"Stars",confetti_currency:"Your currency",confetti_fireworks:"Fireworks",confetti_balloons:"Balloons",confetti_none:"None",ledger:"All bookings",ledger_of:"{points} of {name}",balance_now:"Balance",booking_reversal:"Taken back",booking_penalty:"Missed",booking_carry_over:"Older bookings",booking_manual:"Bonus",booking_task:"Task",booking_request:"Extra",who_decides:"Points",fixed:"Fixed",proposal:"Suggestion",max_points:"At most (optional)",from_time:"From (optional)",until_time:"Until (optional)",penalty:"Deduction if missed",description:"Description (optional)",after:"Only after",on_deadline:"When the time is up",deadline_miss:"Missed",deadline_submit:"Hand in",deadline_approve:"Approve",repeatable:"Can be done several times",claim_timeout:"Minutes to do it once taken",no_limit:"No limit",key:"Key for automations",contains:"What belongs to it?",choose_one:"Choose at least one template.",delete_title:"Delete {title}?",delete_child:"All tasks and points of {name} will be gone. This can't be undone.",delete_template:"Tasks that were already created stay. Automations that use this template will fail.",delete_group:"Its templates stay. Automations that use this group will fail.",mandatory:"Mandatory task",approval:"Needs approval",notify_parents:"Notify parents",help_for:"Help: {label}",help_mandatory:`If it isn't done in time, it stays on the card as missed and the deduction is booked. With notifications, the child gets a reminder shortly before.
Other tasks just disappear when the time is up.`,help_from:"Before that, the child sees the task but can't tick it off yet.",help_until:`After that, the task can't be done anymore. Choose below what happens then: it is missed, handed in or approved.
Without a time it stays open until it's done.`,help_approval:`On: points are only booked when somebody approved.
Off: they are booked right away.`,help_notify_parents:`Turn this off if an automation should decide. The trigger is “Something was handed in”.
You still see it in the parents’ card and can always decide yourselves.`,notify:"Notifications through",no_notifications:"No notifications",notice_new_task:"New task",notice_reminder:"Reminder before the deadline",notice_feedback:"Feedback from parents",notice_pool:"Notice board",why:"Reason",create_anyway:"Create anyway",choose_target:"Choose who should do it.",cancel:"Cancel",family_settings:"More settings",shop:"Shop",back:"Back",buy:"Buy",buy_for:"Buy {title}",missing_points:"{n} to go",left_after:"Then you have {n} left.",parents_agree:"Your parents have to agree first.",bought_done:"It's yours!",bought_open:"Ask your parents for it.",bought_pending:"Now your parents have to agree.",great:"Great!",your_purchases:"Not there yet",to_redeem:"still to come",purchase:"Bought",refunded:"Refunded",empty_shop:"Nothing to buy right now",wants_to_buy:"wants to buy this",bought_this:"bought, please hand it over",script_failed:"The script failed. Hand it over yourself or refund it.",redeemed:"Redeemed",refund:"Refund",refund_title:"Refund: {title}",refund_hint:"{name} gets {n} back.",rewards:"Shop",add_reward:"New reward",no_rewards:"Rewards are what children can buy with their points. A child opens the shop with a tap on its points.",reward_name:"What can be bought?",price:"Price",for_whom:"For whom?",paused:"For nobody right now",script:"Script",no_script:"None, parents tick it off",filled_in:"Filled in with the purchase if left empty.",required:"This is needed.",reward_approval:"Needs approval",help_reward_approval:`On: a parent has to agree first. The points are taken right away and come back if you refuse.
Off: the child gets it right away.`,help_script:`Home Assistant starts it with the purchase, for example to unlock the tablet. If it fails, the purchase shows up in the parents’ card.
Without a script, the purchase waits there until you tick it off.
If the script has fields, you can fill them in here. Text can contain {{ child }}, {{ price }} or {{ reward }}.`,delete_reward:"What was already bought stays.",booking_purchase:"Bought",booking_refund:"Refunded",duties:"Must: {done} of {total}",voluntary:"By choice: {done} of {total}",photo:"Only with a photo",help_photo:"The child has to take a photo to hand this in. You see it when you approve.",with_photo:"with a photo",take_photo:"Take a photo",retake_photo:"Take another photo",photo_unsent:"The photo could not be sent. Please try again.",see_photo:"See the photo",photo_of:"Photo: {title}"},Mi={tasks:"Aufgaben",today:"Heute",must:"Muss",until:"bis {time}",from:"ab {time}",first:"Erst: {titles}",missed:"Verpasst",again:"Nochmal",you_propose:"du schlägst vor",board:"Schwarzes Brett",take:"Mach ich",time_left:"{time} Zeit",hours:"{n} Std.",minutes:"{n} Min.",give_back:"Zurückgeben",locked:"Geht gerade nicht",all_done:"Feierabend!",add:"Ich hab noch was gemacht",what_did_you_do:"Was hast du gemacht?",details:"Erzähl mal",example_request:"z. B. Oma geholfen",example_task:"z. B. Mathe Seite 14",hand_in:"Einreichen",done:"Fertig",close:"Schließen",more:"mehr",less:"weniger",read_aloud:"Vorlesen: {title}",waiting:"wartet auf deine Eltern",rejected:"nicht angenommen",taken_back:"zurückgenommen",bonus:"Bonus",deduction:"Abzug",total:"Tagessumme",nothing_yet:"Noch nichts passiert",loading:"Lädt …",choose_child:"Wähle in den Einstellungen der Karte ein Kind aus.",child_gone:"Dieses Kind ist nicht mehr verfügbar.",not_allowed:"Das kannst du nicht sehen. Verknüpfe deinen Benutzer mit einem Kind oder trage ihn in den Optionen von Kinderarbeit als Elternteil ein.",no_voice:"Die gewählte Stimme ist nicht verfügbar.",voice_failed:"Vorlesen klappt gerade nicht.",card_child:"Kind",card_child_help:"Auf dem Gerät des Kindes nicht nötig: Es sieht sich selbst.",card_big_icons:"Große Symbole",card_tts:"Stimme (optional)",card_tts_help:"Mit einer Stimme bekommt alles einen Knopf zum Vorlesen.",parents:"Eltern",nothing_to_do:"Nichts wartet auf dich",approve:"Genehmigen",approve_all:"Alle {n} genehmigen",reject:"Ablehnen",points_missing:"Bitte erst die Punkte festlegen.",by_deadline:"automatisch eingereicht",suggested:"schlägt {n} vor",original_points:"statt {n}",children:"Kinder",no_children:"Noch keine Kinder. Lege sie in der Verwaltungskarte an.",no_children_yet:"Noch keine Kinder.",no_tasks:"Heute nichts zu tun",points:"Punkte",new_task:"Neue Aufgabe",log:"Aktivität",show_more:"Mehr anzeigen",yesterday:"Gestern",give:"Geben",take_away:"Abziehen",reason:"Grund (optional)",example_reason:"z. B. ungefragt den Tisch gedeckt",book:"Buchen",points_for:"{points} für {name}",task_for:"Neue Aufgabe",whom:"Für wen?",from_template:"Aus einer Vorlage",title:"Was ist zu tun?",create:"Anlegen",created:"Angelegt: {titles}",exists:"{title} gibt es heute schon.",reject_title:"Noch nicht: {title}",give_back_to_child:"Zurück ans Kind",back_to_child:"Nochmal machen",no_second_try:"Endgültig ablehnen",reject_final_title:"Ablehnen: {title}",deadline_needed:"Neue Frist (die alte ist vorbei)",kind_mandatory:"Pflicht",kind_pool:"Brett",kind_extra:"Extra",by:"von {name}",automation:"Automation",time:"Automatisch",someone:"Unbekannter Benutzer",rework:"Nachbessern",rework_why:"Was soll anders sein? (optional)",say_more:"Erzähl mal genauer",too_many:"Das sind zu viele Punkte",goes_without_saying:"Das gehört einfach dazu",not_agreed:"Das war so nicht abgemacht",not_done:"Wurde nicht gemacht",too_long:"Hat zu lange gedauert",final_hint:"Es gibt keinen zweiten Versuch. Die Aufgabe gilt dann als verpasst.",reject_why:"Was fehlt noch? (optional)",again_until:"Neue Frist (optional)",revoke:"Genehmigung zurücknehmen",not_good:"Noch nicht ganz fertig",do_again:"Bitte nochmal machen",tick_off:"Als erledigt abhaken",delete:"Löschen",assign:"Geben an",reopen:"Nochmal öffnen",waits_automation:"Wartet auf Automation",deleted:"Gelöscht: {title}",icon:"Symbol",setup:"Verwaltung",templates:"Vorlagen",groups:"Gruppen",add_child:"Kind hinzufügen",add_template:"Neue Vorlage",add_group:"Neue Gruppe",no_templates:"Vorlagen sind Aufgaben, die immer wieder vorkommen. Eltern legen sie mit einem Tippen an, Automationen über ihren Schlüssel.",no_groups:"Eine Gruppe legt mehrere Aufgaben auf einmal an, zum Beispiel alles für den Schulmorgen.",group_needs_templates:"Lege zuerst eine Vorlage an. Eine Gruppe besteht aus Vorlagen.",save:"Speichern",name:"Name",person:"Benutzer in Home Assistant",nobody:"Keine",person_hint:"Nötig, damit das Kind seine Karte am eigenen Gerät nutzen kann. Hier stehen nur Personen mit Benutzerkonto.",linked:"Verknüpft mit {name}",not_linked:"Ohne Benutzerkonto",picture:"Bild",choose_photo:"Foto wählen",from_person:"Von der Person",remove:"Entfernen",photo_failed:"Dieses Bild lässt sich nicht verwenden.",color:"Farbe",own_color:"Eigene Farbe",sound:"Klang",confetti:"Konfetti",sound_cannon:"Konfettikanone",sound_fanfare:"Fanfare",sound_level_up:"Level geschafft",sound_cash_register:"Kasse",sound_applause:"Applaus",sound_magic:"Zauberstab",sound_chime:"Glöckchen",sound_none:"Nur der Stempel",confetti_paper:"Papierschnipsel",confetti_stars:"Sterne",confetti_currency:"Eure Währung",confetti_fireworks:"Feuerwerk",confetti_balloons:"Luftballons",confetti_none:"Keins",ledger:"Alle Buchungen",ledger_of:"{points} von {name}",balance_now:"Stand",booking_reversal:"Zurückgenommen",booking_penalty:"Verpasst",booking_carry_over:"Ältere Buchungen",booking_manual:"Bonus",booking_task:"Aufgabe",booking_request:"Extra",who_decides:"Punkte",fixed:"Fest",proposal:"Vorschlag",max_points:"Höchstens (optional)",from_time:"Ab (optional)",until_time:"Bis (optional)",penalty:"Abzug, wenn verpasst",description:"Beschreibung (optional)",after:"Erst nach",on_deadline:"Wenn die Zeit um ist",deadline_miss:"Verpasst",deadline_submit:"Einreichen",deadline_approve:"Genehmigen",repeatable:"Geht mehrmals",claim_timeout:"Minuten Zeit nach dem Schnappen",no_limit:"Unbegrenzt",key:"Schlüssel für Automationen",contains:"Was gehört dazu?",choose_one:"Wähle mindestens eine Vorlage aus.",delete_title:"{title} löschen?",delete_child:"Alle Aufgaben und Punkte von {name} sind dann weg. Das lässt sich nicht rückgängig machen.",delete_template:"Schon angelegte Aufgaben bleiben. Automationen mit dieser Vorlage schlagen dann fehl.",delete_group:"Die Vorlagen bleiben. Automationen mit dieser Gruppe schlagen dann fehl.",mandatory:"Pflichtaufgabe",approval:"Erfordert Freigabe",notify_parents:"Eltern benachrichtigen",help_for:"Hilfe: {label}",help_mandatory:`Wird sie nicht rechtzeitig erledigt, bleibt sie an dem Tag als verpasst stehen und der Abzug wird gebucht. Mit Benachrichtigungen wird das Kind kurz vorher erinnert.
Andere Aufgaben verschwinden einfach, wenn die Zeit um ist.`,help_from:"Vorher sieht das Kind die Aufgabe schon, kann sie aber noch nicht abhaken.",help_until:`Danach geht die Aufgabe nicht mehr. Was dann passiert, wählst du darunter: Sie gilt als verpasst, wird eingereicht oder genehmigt.
Ohne Uhrzeit bleibt sie offen, bis sie erledigt ist.`,help_approval:`An: Punkte gibt es erst, wenn jemand genehmigt hat.
Aus: Punkte gibt es sofort.`,help_notify_parents:`Schalte das aus, wenn eine Automation entscheiden soll. Der Auslöser dafür heißt „Etwas wurde eingereicht“.
Ihr seht es trotzdem in der Elternkarte und könnt jederzeit selbst entscheiden.`,notify:"Benachrichtigungen über",no_notifications:"Keine Benachrichtigungen",notice_new_task:"Neue Aufgabe",notice_reminder:"Erinnerung vor Fristende",notice_feedback:"Rückmeldung der Eltern",notice_pool:"Schwarzes Brett",why:"Grund",create_anyway:"Trotzdem anlegen",choose_target:"Wähle aus, wer das machen soll.",cancel:"Abbrechen",family_settings:"Weitere Einstellungen",shop:"Shop",back:"Zurück",buy:"Kaufen",buy_for:"{title} kaufen",missing_points:"noch {n}",left_after:"Danach hast du noch {n}.",parents_agree:"Deine Eltern müssen erst zustimmen.",bought_done:"Gehört dir!",bought_open:"Sag deinen Eltern Bescheid.",bought_pending:"Jetzt müssen deine Eltern noch zustimmen.",great:"Super!",your_purchases:"Schon gekauft",to_redeem:"kommt noch",purchase:"Gekauft",refunded:"Erstattet",empty_shop:"Gerade gibt es nichts zu kaufen",wants_to_buy:"möchte das kaufen",bought_this:"gekauft, bitte einlösen",script_failed:"Das Skript ist fehlgeschlagen. Löst es selbst ein oder erstattet es.",redeemed:"Eingelöst",refund:"Erstatten",refund_title:"Erstatten: {title}",refund_hint:"{name} bekommt {n} zurück.",rewards:"Shop",add_reward:"Neue Belohnung",no_rewards:"Belohnungen können Kinder mit ihren Punkten kaufen. Den Shop öffnen sie mit einem Tipp auf ihren Punktestand.",reward_name:"Was gibt es?",price:"Preis",for_whom:"Für wen?",paused:"Gerade für niemanden",script:"Skript",no_script:"Keins, Eltern haken ab",filled_in:"Leer wird es beim Kauf automatisch gefüllt.",required:"Das wird gebraucht.",reward_approval:"Erfordert Freigabe",help_reward_approval:`An: Ihr müsst erst zustimmen. Die Punkte sind sofort weg und kommen zurück, wenn ihr ablehnt.
Aus: Das Kind bekommt die Belohnung sofort.`,help_script:`Home Assistant startet es beim Kauf, zum Beispiel um das Tablet freizuschalten. Schlägt es fehl, steht der Kauf in der Elternkarte.
Ohne Skript steht er dort, bis ihr ihn abhakt.
Hat das Skript Felder, könnt ihr sie hier ausfüllen. In Texten gehen auch {{ child }}, {{ price }} und {{ reward }}.`,delete_reward:"Schon Gekauftes bleibt.",booking_purchase:"Gekauft",booking_refund:"Erstattet",duties:"Pflicht: {done} von {total}",voluntary:"Freiwillig: {done} von {total}",photo:"Nur mit Foto",help_photo:"Das Kind kann nur mit einem Foto abgeben. Ihr seht es bei der Freigabe.",with_photo:"mit Foto",take_photo:"Foto machen",retake_photo:"Neues Foto",photo_unsent:"Das Foto kam nicht an. Bitte nochmal versuchen.",see_photo:"Siehe Foto",photo_of:"Foto: {title}"};function N(o){let i=o.startsWith("de")?Mi:zi;return(e,t={})=>i[e].replace(/{(\w+)}/g,(n,s)=>String(t[s]))}function je({connection:o},i,e,t){let n=!0,s,a,r=async()=>{clearTimeout(s);try{let h=await o.subscribeMessage(u=>n&&e(u),i,{resubscribe:!1});n?a=h:h().catch(()=>{})}catch(h){if(!n)return;let{code:u,translation_key:d}=h;u==="unauthorized"?t("not_allowed"):d==="child_required"?t("choose_child"):d==="child_not_found"?t("child_gone"):s=window.setTimeout(r,5e3)}},c=()=>{r()};return o.addEventListener("ready",c),r(),()=>{n=!1,clearTimeout(s),o.removeEventListener("ready",c),a?.().catch(()=>{})}}var Bi={mandatory:"mdi:exclamation-thick",pool:"mdi:pin",extra:"mdi:hand-heart"},Oi=350,Qt="mdi:broom",Ne=class extends y{constructor(){super(...arguments);this._t=N("en");this._busy=!1}static{this.styles=Q}static{this.properties={hass:{attribute:!1},_view:{state:!0},_problem:{state:!0},_sheet:{state:!0},_failure:{state:!0},_help:{state:!0}}}static getStubConfig(){return{}}static getConfigForm(){return{schema:[]}}setConfig(){}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),Kt().catch(()=>{}),this.hass&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._releasePage?.(),this._unsubscribe?.(),this._unsubscribe=void 0}_subscribe(){this._unsubscribe?.(),this._problem=void 0,this._unsubscribe=je(this.hass,{type:this._command},e=>{this._view=e.children?e:void 0,this._problem=e.children?void 0:this._t("not_allowed")},e=>{this._problem=this._t(e)})}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=N(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let t=this.renderRoot.querySelector("dialog");t.open||(t.showModal(),this._releasePage=ze());let n=e.get("_sheet");n&&n.kind!==this._sheet.kind&&(t.scrollTop=0)}e.has("_failure")&&this._failure&&this.renderRoot.querySelector(".failure")?.scrollIntoView({block:"nearest"})}async _call(e,t,n=!1){this._failure=void 0;try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1,n)??{}}catch(s){let a=await Re(this.hass,s);this._sheet?this._failure=a:S(this,a);return}}async _once(e){if(!this._busy){this._busy=!0;try{await e(),await new Promise(t=>setTimeout(t,Oi))}finally{this._busy=!1}}}_finish(e,t){this._once(async()=>{await this._call(e,t)&&this._close()})}_close(){this.renderRoot.querySelector("dialog")?.close()}render(){return this.hass?!this._view||this._problem?l`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`:l`<ha-card>
      ${this._content(this._view)} ${this._sheet?this._dialog(this._sheet):p}
    </ha-card>`:p}_amount(e){return l`<span class="amount"
      >${e}<ha-icon .icon=${this._view.currency.icon}></ha-icon
    ></span>`}_tag(e){let t=e&&Bi[e];return t?l`<span class="tag ${e}"
      ><ha-icon .icon=${t}></ha-icon>${this._t(`kind_${e}`)}</span
    >`:p}_face(e){return e?l`<span class="face" style=${T({"--kid":D(e)})}
      >${e.picture?l`<img src=${e.picture} alt="" />`:e.icon?l`<ha-icon .icon=${e.icon}></ha-icon>`:Ee(e.name)}</span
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
    </button>`}_explain(...e){return this._help&&e.includes(this._help)?l`<p class="explain" role="status">${this._t(`help_${this._help}`)}</p>`:p}_time(e,t,n){let s=this._t(`${e}_time`);return l`<div class="field">
      <span class="head"
        ><label for=${e}>${s}</label>${this._helpFor(e,s)}</span
      >
      <input
        type="time"
        id=${e}
        .value=${q(t?.slice(0,5)??"")}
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
        ${this._failure?l`<p class="failure" role="alert">${this._failure}</p>`:p}
      </form>
    </dialog>`}};var de={title:"",description:null,icon:Qt,mandatory:!1,points:1,points_mode:"fixed",max_points:null,penalty:0,on_deadline:"miss",repeatable:!1,photo:!1,approval:"parent",claim_timeout:null,available_from:null,deadline:null,depends_on:[]},U=(o,i)=>o.includes(i)?o.filter(e=>e!==i):[...o,i],ee=class extends Ne{_taskData(i){return{title:i.title.trim(),description:i.description?.trim()||null,icon:i.icon,mandatory:i.mandatory,points:i.points,points_mode:i.points_mode,max_points:i.points_mode==="proposal"?i.max_points:null,penalty:i.mandatory?i.penalty:0,approval:i.approval,claim_timeout:i.claim_timeout,repeatable:i.repeatable,photo:i.photo,available_from:i.available_from,deadline:i.deadline,on_deadline:i.deadline&&!i.photo?i.on_deadline:"miss",depends_on:i.depends_on}}_taskFields(i,e,{after:t,pool:n,timeout:s}){let a=r=>r.target.value;return l`<label
        >${this._t("title")}
        <input
          name="title"
          maxlength="100"
          required
          pattern=".*\\S.*"
          .value=${q(i.title)}
          @input=${r=>e({title:a(r)})}
        />
      </label>
      <label
        >${this._t("description")}
        <input
          name="description"
          .value=${q(i.description??"")}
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
      ${i.deadline&&!i.photo?l`<h4>${this._t("on_deadline")}</h4>
            <div class="chips">
              ${["miss","submit","approve"].map(r=>this._choice(this._t(`deadline_${r}`),r===i.on_deadline,()=>e({on_deadline:r})))}
            </div>`:p}
      ${this._check("mandatory",i.mandatory,r=>e({mandatory:r}))}
      ${i.mandatory?l`<h4>${this._t("penalty")}</h4>
            ${this._stepper(i.penalty,0,r=>e({penalty:r}))}`:p}
      ${this._check("photo",i.photo,r=>e({photo:r}))}
      ${this._check("approval",i.approval!=="none",r=>e({approval:r?"parent":"none"}))}
      ${i.approval==="none"?p:this._check("notify_parents",i.approval==="parent",r=>e({approval:r?"parent":"automatic"}))}
      ${n?p:l`<label class="check"
            ><input
              type="checkbox"
              name="repeatable"
              .checked=${q(i.repeatable)}
              @change=${r=>e({repeatable:r.target.checked})}
            />${this._t("repeatable")}</label
          >`}
      ${t.length&&!n?l`<h4>${this._t("after")}</h4>
            <div class="chips scroll">
              ${t.map(({key:r,title:c})=>this._choice(c,i.depends_on.includes(r),()=>e({depends_on:U(i.depends_on,r)})))}
            </div>`:p}
      ${s?this._number("claim_timeout",i.claim_timeout&&i.claim_timeout/60,r=>e({claim_timeout:r&&Math.round(r*60)}),this._t("no_limit")):p}`}_number(i,e,t,n=""){return l`<label
      >${this._t(i)}
      <input
        class="number"
        type="number"
        inputmode="numeric"
        min="1"
        name=${i}
        placeholder=${n}
        .value=${q(e?.toString()??"")}
        @input=${s=>t(Number(s.target.value)||null)}
      />
    </label>`}};var Di=["children","templates","groups","rewards"],ji=["cannon","fanfare","level_up","cash_register","applause","magic","chime","none"],Ni=["paper","stars","currency","fireworks","balloons","none"],Xt="mdi:clipboard-check-outline",ei="mdi:gift",pt=new Set(["child","device_id","price","purchase_id","reward","reward_id"]);function ti(o){return Object.fromEntries(Object.entries(o).filter(([,i])=>i!=null&&i!==""))}var si=["new_task","reminder","feedback","pool"],Li={name:"",color:null,icon:null,picture:null,person:null,sound:"cannon",confetti:"paper",notify:null,notices:[...si]},Vi={ä:"ae",ö:"oe",ü:"ue",ß:"ss"};function ii(o,i){let e=o.toLowerCase().replace(/[äöüß]/g,n=>Vi[n]).normalize("NFD").replace(/[^a-z0-9\s_-]/g,"").trim().replace(/[\s_-]+/g,"_").replace(/^_|_$/g,"")||"x",t=e;for(let n=2;i.some(s=>s.key===t);n++)t=`${e}_${n}`;return t}var ni=o=>o?.slice(0,5)??"",Le=class extends ee{constructor(){super(...arguments);this._command="kinderarbeit/subscribe_admin";this._tab="children";this._uploading=!1}static{this.styles=[Q,Lt]}static{this.properties={_tab:{state:!0},_uploading:{state:!0}}}_deleteLater(e,t,n,s){this._sheet={kind:"delete",title:e,warning:t,action:n,data:s}}async _showLedger(e){this._sheet={kind:"ledger",child:e};let t=await this._call("get_ledger",{device_id:e.device_id,limit:200},!0);t?.response&&this._sheet?.kind==="ledger"&&(this._sheet={kind:"ledger",child:e,...t.response})}async _upload(e){let t=e.target,n=t.files?.[0];if(!n||this._uploading)return;let{child:s}=this._sheet;this._uploading=!0,this._failure=void 0;try{let a=await qt(this.hass,n),r=this._sheet;r?.kind==="child"&&r.child===s&&(this._sheet={...r,draft:{...r.draft,picture:a,icon:null}})}catch{this._sheet&&(this._failure=this._t("photo_failed"))}finally{this._uploading=!1,t.value=""}}_submitSheet(e){e.preventDefault();let t=this._sheet,n=new FormData(e.target),s=c=>String(n.get(c)??"").trim(),{templates:a,groups:r}=this._view;if(t.kind==="child"){if(this._uploading)return;let{child:c,draft:h}=t,{name:u,person:d,color:_,icon:f,picture:m,sound:g,confetti:E,notify:pe,notices:hi}=h;this._finish("save_child",{name:u.trim(),color:_,icon:f,picture:m,sound:g,confetti:E,notify:pe,notices:hi,...c&&{device_id:c.device_id},...d!==(c?.person??null)&&{person:d}})}else if(t.kind==="template"){let{template:c,draft:h}=t;this._finish("save_template",{template:c?.key??ii(h.title,a),...this._taskData(h)})}else if(t.kind==="group"){if(!t.draft.length){this._failure=this._t("choose_one");return}let c=s("name");this._finish("save_group",{group:t.group?.key??ii(c,r),name:c,templates:t.draft})}else if(t.kind==="reward"){let{reward:c,draft:h}=t,u=h.script_data,d=Object.entries(this._scriptFields(h.script)).filter(([_,{required:f}])=>f&&!(_ in u)&&!pt.has(_)).map(([_])=>_);if(d.length){this._sheet={...t,missing:d},this.updateComplete.then(()=>this.renderRoot.querySelector("ha-form")?.scrollIntoView({block:"center"}));return}this._finish("save_reward",{...c&&{reward_id:c.id},title:h.title.trim(),description:h.description?.trim()||null,icon:h.icon,price:h.price,script:h.script,script_data:u,approval:h.approval,device_id:this._view.children.filter(({id:_})=>h.children.includes(_)).map(_=>_.device_id)})}else t.kind==="delete"&&this._finish(t.action,t.data)}_content(e){return l`<header>
        <ha-icon icon="mdi:cog"></ha-icon>
        <h2>${this._t("setup")}</h2>
      </header>
      <div class="tabs" role="tablist">
        ${Di.map(t=>l`<button
            role="tab"
            aria-selected=${t===this._tab}
            @click=${()=>{this._tab=t}}
          >
            ${this._t(t)}<small>${e[t].length}</small>
          </button>`)}
      </div>
      <section role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="children"?this._children(e):this._tab==="templates"?this._templates(e):this._tab==="groups"?this._groups(e):this._rewards(e)}
      </section>`}_add(e,t){return l`<button class="wide" @click=${t}>
      <ha-icon icon="mdi:plus"></ha-icon>${e}
    </button>`}_row(e,t,n,s,a){return l`<button class="task" @click=${a}>
      ${e}<span class="what"><span>${t}</span>${n}</span>${s}<ha-icon
        class="chevron"
        icon="mdi:chevron-right"
      ></ha-icon>
    </button>`}_children({children:e,persons:t}){return l`${e.length?l`<div class="tasks">
          ${b(e,({id:n})=>n,n=>{let s=t.find(({entity_id:a})=>a===n.person);return this._row(this._face(n),n.name,l`<small
                >${s?this._t("linked",{name:s.name}):this._t("not_linked")}</small
              >`,this._amount(R(n.balance)),()=>{this._sheet={kind:"child",child:n,draft:n}})})}
        </div>`:l`<p>${this._t("no_children_yet")}</p>`}
    ${this._add(this._t("add_child"),()=>{this._sheet={kind:"child",draft:Li}})}
    ${this.hass.user?.is_admin?l`<a href="/config/integrations/integration/kinderarbeit">
          <ha-icon icon="mdi:tune"></ha-icon>${this._t("family_settings")}
        </a>`:p}`}_templates({templates:e}){return l`${e.length?l`<div class="tasks">
          ${b(e,({key:t})=>t,t=>{let{icon:n,title:s,mandatory:a,points:r,points_mode:c}=t,h=[t.available_from&&this._t("from",{time:ni(t.available_from)}),t.deadline&&this._t("until",{time:ni(t.deadline)}),c==="proposal"&&this._t("proposal")].filter(Boolean);return this._row(l`<ha-icon .icon=${n??Xt}></ha-icon>`,s,a||h.length?l`<small
                    >${this._tag(a?"mandatory":null)}${h.join(" · ")}</small
                  >`:p,c==="fixed"&&r?this._amount(r):p,()=>{this._sheet={kind:"template",template:t,draft:t}})})}
        </div>`:l`<p>${this._t("no_templates")}</p>`}
    ${this._add(this._t("add_template"),()=>{this._sheet={kind:"template",draft:de}})}`}_groups({groups:e,templates:t}){let n=new Map(t.map(({key:s,title:a})=>[s,a]));return l`${e.length?l`<div class="tasks">
          ${b(e,({key:s})=>s,s=>this._row(l`<ha-icon icon="mdi:playlist-star"></ha-icon>`,s.name,l`<small
                >${s.templates.map(a=>n.get(a)??a).join(", ")}</small
              >`,p,()=>{this._sheet={kind:"group",group:s,draft:s.templates}}))}
        </div>`:l`<p>${this._t(t.length?"no_groups":"group_needs_templates")}</p>`}
    ${t.length?this._add(this._t("add_group"),()=>{this._sheet={kind:"group",draft:[]}}):p}`}_rewards({rewards:e,children:t}){return l`${e.length?l`<div class="tasks">
          ${b(e,({id:n})=>n,n=>{let s=t.filter(({id:a})=>n.children.includes(a)).map(({name:a})=>a);return this._row(l`<ha-icon .icon=${n.icon??ei}></ha-icon>`,n.title,l`<small>${s.join(", ")||this._t("paused")}</small>`,this._amount(R(n.price)),()=>{this._sheet={kind:"reward",reward:n,draft:n}})})}
        </div>`:l`<p>${this._t("no_rewards")}</p>`}
    ${this._add(this._t("add_reward"),()=>{this._sheet={kind:"reward",draft:{title:"",description:null,icon:ei,price:10,children:t.map(({id:n})=>n),script:null,script_data:{},approval:!1}}})}`}_form(e){switch(e.kind){case"child":return this._childForm(e);case"template":return this._templateForm(e);case"group":return this._groupForm(e);case"reward":return this._rewardForm(e);case"ledger":return this._ledger(e);default:return[this._t("delete_title",{title:e.title}),l`<p>${e.warning}</p>
            <div class="pair">
              <button type="button" class="wide" @click=${this._close}>
                ${this._t("cancel")}
              </button>
              <button class="solid danger">${this._t("delete")}</button>
            </div>`]}}_deleteButton(e){return l`<button type="button" class="wide danger" @click=${e}>
      <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
    </button>`}_keyHint(e){return e?l`<small class="key">${this._t("key")}: <code>${e}</code></small>`:p}_childForm(e){let{child:t,draft:n}=e,{children:s,persons:a,currency:r,notify_targets:c}=this._view,h=m=>{this._sheet={...e,draft:{...n,...m}}},u=a.find(({entity_id:m})=>m===n.person),d=m=>{let g=a.find(({entity_id:E})=>E===m);h({person:g?.entity_id??null,...g&&(!n.name.trim()||n.name===u?.name)&&{name:g.name},...g&&!n.icon&&(!n.picture||n.picture===u?.picture)&&{picture:g.picture}})},_=s.filter(({id:m})=>m!==t?.id).map(m=>m.person),f=t?D({id:t.id,color:n.color}):n.color;return[t?.name??this._t("add_child"),l`<label
          >${this._t("person")}
          <select
            @change=${m=>d(m.target.value)}
          >
            <option value="" ?selected=${!u}>${this._t("nobody")}</option>
            ${a.filter(({entity_id:m})=>!_.includes(m)).map(({entity_id:m,name:g})=>l`<option value=${m} ?selected=${m===n.person}>${g}</option>`)}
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
            @input=${m=>h({name:m.target.value})}
          />
        </label>
        <h4>${this._t("picture")}</h4>
        <div class="photo" aria-busy=${this._uploading}>
          ${this._face({...n,id:t?.id??"",name:n.name||"?",color:f})}
          <div class="chips">
            <label class="chip"
              ><input type="file" accept="image/*" @change=${this._upload} /><ha-icon
                icon="mdi:camera"
              ></ha-icon
              >${this._t("choose_photo")}</label
            >
            ${u?.picture&&u.picture!==n.picture?this._option(this._t("from_person"),()=>h({picture:u.picture,icon:null})):p}
            ${n.picture?this._option(this._t("remove"),()=>h({picture:null})):p}
          </div>
        </div>
        ${this._iconPicker(n.icon,m=>h(m?{icon:m,picture:null}:{icon:m}))}
        <h4>${this._t("color")}</h4>
        <div class="colors">
          ${at.map(m=>l`<button
              type="button"
              style="background: ${m}"
              aria-label=${m}
              aria-pressed=${m===f}
              @click=${()=>h({color:m})}
            ></button>`)}
          <input
            type="color"
            aria-label=${this._t("own_color")}
            .value=${f??"#6b7280"}
            @change=${m=>h({color:m.target.value})}
          />
        </div>
        <h4>${this._t("sound")}</h4>
        <div class="chips">
          ${ji.map(m=>this._choice(this._t(`sound_${m}`),m===n.sound,()=>{X(m),h({sound:m})}))}
        </div>
        <h4>${this._t("confetti")}</h4>
        <div class="chips confetti">
          ${Ni.map(m=>this._choice(m==="currency"?l`<ha-icon .icon=${r.icon}></ha-icon>${this._t("confetti_currency")}`:this._t(`confetti_${m}`),m===n.confetti,()=>{let g=this.renderRoot.querySelector(".confetti"),E=g.querySelector("ha-icon");m!=="none"&&Se(m,g,Me(E)),h({confetti:m})}))}
        </div>
        <label
          >${this._t("notify")}
          <select
            @change=${m=>h({notify:m.target.value||null})}
          >
            <option value="" ?selected=${!n.notify}>${this._t("no_notifications")}</option>
            ${[...new Set([...t?.notify?[t.notify]:[],...c])].map(m=>l`<option value=${m} ?selected=${m===n.notify}>
                  ${m}
                </option>`)}
          </select>
        </label>
        ${n.notify?l`<div class="chips" role="group" aria-label=${this._t("notify")}>
              ${si.map(m=>this._choice(this._t(`notice_${m}`),n.notices.includes(m),()=>h({notices:U(n.notices,m)})))}
            </div>`:p}
        <button class="solid" ?disabled=${this._uploading}>${this._t("save")}</button>
        ${t?l`<button type="button" class="wide" @click=${()=>this._showLedger(t)}>
                <ha-icon icon="mdi:format-list-bulleted"></ha-icon>${this._t("ledger")}
              </button>
              ${this._deleteButton(()=>this._deleteLater(t.name,this._t("delete_child",{name:t.name}),"delete_child",{device_id:t.device_id}))}`:p}`]}_option(e,t){return l`<button type="button" class="chip" @click=${t}>${e}</button>`}_ledger(e){let{child:t,balance:n,entries:s}=e,a=this._view.currency.name;return[this._t("ledger_of",{points:a,name:t.name}),s?l`<div class="total">
              <span>${this._t("balance_now")}</span>
              <span class="balance ${n<0?"debt":""}"
                >${this._amount(R(n))}</span
              >
            </div>
            ${s.length?l`<div class="tasks">${s.map(r=>this._booking(r))}</div>`:l`<p>${this._t("nothing_yet")}</p>`}`:l`<p>${this._t("loading")}</p>`]}_booking({points:e,kind:t,created_at:n,title:s,reason:a}){let r=t==="manual"&&e<0?this._t("deduction"):this._t(`booking_${t}`),c=s??a??r,h=[j(this.hass,n),c!==r&&t!=="task"&&r,s&&a];return l`<div class="task">
      <span class="what"
        ><span>${c}</span><small>${h.filter(Boolean).join(" · ")}</small></span
      >
      <span class=${e<0?"minus":""}>${this._amount(z(e))}</span>
    </div>`}_templateForm(e){let{template:t,draft:n}=e,s=r=>{this._sheet={...e,draft:{...n,...r}}},a=this._view.templates.filter(({key:r})=>r!==t?.key);return[t?.title??this._t("add_template"),l`${this._taskFields(n,s,{after:a,pool:!1,timeout:!!t?.claim_timeout})}
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(t?.key)}
        ${t?this._deleteButton(()=>this._deleteLater(t.title,this._t("delete_template"),"delete_template",{template:t.key})):p}`]}_scriptFields(e){let t=this._view.scripts.find(({entity_id:n})=>n===e)?.action;return t&&this.hass.services?.script?.[t]?.fields||{}}_scriptForm({draft:e,missing:t},n){let s=this._scriptFields(e.script),a=Object.keys(s);return a.length?l`<ha-form
      .hass=${this.hass}
      .data=${e.script_data}
      .schema=${a.map(r=>({name:r,required:!!s[r].required&&!pt.has(r),selector:s[r].selector??{text:{}}}))}
      .error=${Object.fromEntries((t??[]).filter(r=>!(r in e.script_data)).map(r=>[r,this._t("required")]))}
      .computeLabel=${({name:r})=>s[r]?.name||r}
      .computeHelper=${({name:r})=>[s[r]?.description,pt.has(r)&&this._t("filled_in")].filter(Boolean).join(" ")}
      @value-changed=${r=>{r.stopPropagation(),n(ti(r.detail.value))}}
    ></ha-form>`:p}_rewardForm(e){let{reward:t,draft:n}=e,{children:s,scripts:a}=this._view,r=d=>{this._sheet={...e,draft:{...n,...d}}},c=d=>d.target.value,h=n.script&&!a.some(({entity_id:d})=>d===n.script)?[{entity_id:n.script,name:n.script,action:""},...a]:a,u=this._t("script");return[t?.title??this._t("add_reward"),l`<label
          >${this._t("reward_name")}
          <input
            name="title"
            maxlength="100"
            required
            pattern=".*\\S.*"
            .value=${n.title}
            @input=${d=>r({title:c(d)})}
          />
        </label>
        <label
          >${this._t("description")}
          <input
            name="description"
            .value=${n.description??""}
            @input=${d=>r({description:c(d)})}
          />
        </label>
        ${this._iconPicker(n.icon,d=>r({icon:d}))}
        <h4>${this._t("price")}</h4>
        ${this._stepper(n.price,1,d=>r({price:d}))}
        <h4>${this._t("for_whom")}</h4>
        <div class="chips">
          ${s.map(d=>this._choice(l`${this._face(d)}${d.name}`,n.children.includes(d.id),()=>r({children:U(n.children,d.id)})))}
        </div>
        ${n.children.length?p:l`<small>${this._t("paused")}</small>`}
        <div class="field">
          <span class="head"
            ><label for="script">${u}</label>${this._helpFor("script",u)}</span
          >
          <select
            id="script"
            @change=${d=>{let _=c(d)||null,f=Object.entries(this._scriptFields(_)).map(([m,g])=>[m,g.default]);r({script:_,script_data:ti(Object.fromEntries(f))})}}
          >
            <option value="" ?selected=${!n.script}>${this._t("no_script")}</option>
            ${h.map(({entity_id:d,name:_})=>l`<option value=${d} ?selected=${d===n.script}>${_}</option>`)}
          </select>
        </div>
        ${this._explain("script")}
        ${this._scriptForm(e,d=>r({script_data:d}))}
        ${this._check("reward_approval",n.approval,d=>r({approval:d}))}
        <button class="solid">${this._t("save")}</button>
        ${t?this._deleteButton(()=>this._deleteLater(t.title,this._t("delete_reward"),"delete_reward",{reward_id:t.id})):p}`]}_groupForm(e){let{group:t,draft:n}=e;return[t?.name??this._t("add_group"),l`<label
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
          ${this._view.templates.map(({key:s,title:a,icon:r})=>this._choice(l`<ha-icon .icon=${r??Xt}></ha-icon>${a}`,n.includes(s),()=>{this._sheet={...e,draft:U(n,s)}}))}
        </div>
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(t?.key)}
        ${t?this._deleteButton(()=>this._deleteLater(t.name,this._t("delete_group"),"delete_group",{group:t.key})):p}`]}};var $=B(class extends A{constructor(o){if(super(o),o.type!==x.ATTRIBUTE||o.name!=="class"||o.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(o){return" "+Object.keys(o).filter(i=>o[i]).join(" ")+" "}update(o,[i]){if(this.st===void 0){this.st=new Set,o.strings!==void 0&&(this.nt=new Set(o.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in i)i[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(i)}let e=o.element.classList;for(let t of this.st)t in i||(e.remove(t),this.st.delete(t));for(let t in i){let n=!!i[t];n===this.st.has(t)||this.nt?.has(t)||(n?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return v}});var Hi=8,Ve=o=>o.filter(i=>i==="done").length;function ut(o,{mandatory:i,optional:e}){let t=(n,s)=>s.length&&o(n,{done:Ve(s),total:s.length});return[t("duties",i),t("voluntary",e)].filter(Boolean).join(" · ")}function He(o,i){let{mandatory:e,optional:t}=i;if(!e.length&&!t.length)return p;let n=r=>l`<i class=${r}></i>`,s=r=>l`<ha-icon
      class=${r}
      icon=${r==="done"?"mdi:star":"mdi:star-outline"}
    ></ha-icon>`,a=(r,c)=>r.length?l`<span
          >${r.length>Hi?l`${c("done")}<b>${Ve(r)}/${r.length}</b>`:r.map(c)}</span
        >`:p;return l`<span class="marks" role="img" aria-label=${ut(o,i)}
    >${a(e,n)}${a(t,s)}</span
  >`}var Fe=k`
  .marks {
    --mdc-icon-size: 21px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin-top: 6px;
  }
  .marks span {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
  }
  .marks i {
    box-sizing: border-box;
    width: 16px;
    height: 16px;
    border: 2px solid var(--mark-open);
    border-radius: 50%;
  }
  .marks ha-icon {
    width: 21px;
    height: 21px;
    margin-inline: -1px;
    color: var(--mark-open);
    font-size: 21px;
  }
  .marks i.done {
    border-color: var(--mark-done);
    background: var(--mark-done);
  }
  .marks ha-icon.done {
    color: var(--mark-done);
  }
  .marks .missed {
    border-color: var(--mark-missed, var(--mark-open));
    border-style: dotted;
  }
`;var oi=k`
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
  .marks {
    --mark-open: #ffffffa6;
    --mark-done: var(--yellow);
    margin-top: 8px;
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
  button.pts {
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    min-height: 58px;
    line-height: 1;
  }
  button.pts:active {
    transform: scale(0.94);
  }
  .to-shop {
    display: flex;
    align-items: center;
    gap: 3px;
    font: 700 13px/1 "Kinderarbeit Rubik", var(--ha-font-family-body, sans-serif);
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
  .press:disabled {
    opacity: 0.5;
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
  form,
  .shop {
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
  .top .amount {
    font-size: 23px;
  }
  .shop p {
    margin: 0;
    font-size: 18px;
    text-align: center;
  }
  .failure {
    margin: 0;
    color: var(--red);
    font-weight: 700;
  }
  .shelf {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
    gap: 12px;
  }
  .offer {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 8px;
    border-radius: 12px;
    background: var(--paper);
    text-align: center;
    overflow-wrap: anywhere;
  }
  .offer .picture {
    height: 96px;
    font-size: 60px;
  }
  .offer .picture > ha-icon {
    animation: none;
  }
  .offer .say {
    right: 6px;
    bottom: 6px;
    width: 44px;
    height: 44px;
    font-size: 26px;
  }
  .offer.off .picture {
    background: color-mix(in srgb, var(--task) 45%, var(--muted));
  }
  .offer .take {
    min-height: 48px;
    margin-top: auto;
    font-size: 19px;
  }
  .offer .take:disabled .amount {
    color: var(--muted);
  }
  .saved {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    min-height: 24px;
    border-radius: 12px;
    background: var(--body);
    font-size: 14px;
    font-weight: 700;
  }
  .saved i {
    position: absolute;
    inset: 0 auto 0 0;
    background: color-mix(in srgb, var(--yellow) 60%, transparent);
  }
  .saved span {
    position: relative;
  }
  .bought {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 12px;
    border-radius: 10px;
    background: var(--paper);
  }
  .bought > ha-icon {
    font-size: 30px;
  }
  .bought > span {
    flex: 1;
  }
  .bought small {
    display: block;
  }
  .shop .press .amount,
  .shop .press ha-icon {
    font-size: 24px;
  }
  .shop .back {
    margin: 0 auto;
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
  .camera {
    position: relative;
    display: grid;
    overflow: hidden;
    border: 3px dashed var(--muted);
    border-radius: 14px;
    background: var(--paper);
    font-weight: 700;
    cursor: pointer;
  }
  .camera:focus-within {
    outline: 3px solid var(--ink);
    outline-offset: 2px;
  }
  .camera input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .camera span {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 18px;
    font-size: 19px;
  }
  .camera ha-icon {
    font-size: 54px;
  }
  .camera.taken {
    border: 0;
  }
  .camera img {
    width: 100%;
    max-height: 42vh;
    object-fit: contain;
    background: #0002;
  }
  .camera.taken span {
    flex-direction: row;
    justify-content: center;
    padding: 10px;
    font-size: 16px;
  }
  .camera.taken ha-icon {
    font-size: 24px;
  }
  dialog .press:disabled {
    opacity: 0.5;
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
`;var Fi=[["Grandstander","800","grandstander-latin-800-normal"],["Rubik","500","rubik-latin-500-normal"],["Rubik","700","rubik-latin-700-normal"]],ai=!1;function ri(){if(!ai){ai=!0;for(let[o,i,e]of Fi){let t=new URL(`fonts/${e}.woff2`,import.meta.url).href;document.fonts.add(new FontFace(`Kinderarbeit ${o}`,`url("${t}")`,{weight:i,display:"swap"}))}}}function Ie(o){let i=[];return o.deadline&&i.push(Date.parse(o.deadline)),o.claimed_at&&o.claim_timeout&&i.push(Date.parse(o.claimed_at)+o.claim_timeout*1e3),i.length?new Date(Math.min(...i)):void 0}function li(o,i){return(Ie(o)?.getTime()??1/0)-(Ie(i)?.getTime()??1/0)||0}var Ke=["#c8324a","#2f6fd6","#7a4fc0","#2f8f5b","#c9540a","#0f7f8c"],Ii=950,qe="mdi:gift",ci=o=>new Promise(i=>setTimeout(i,o)),Ue=class extends y{constructor(){super();this._tab="tasks";this._busy=!1;this._t=N("en");new we(this)}static{this.styles=[oi,Fe]}static{this.properties={hass:{attribute:!1},_config:{state:!0},_view:{state:!0},_problem:{state:!0},_tab:{state:!0},_selected:{state:!0},_stamped:{state:!0},_busy:{state:!0},_sheet:{state:!0},_shop:{state:!0},_failure:{state:!0},_speech:{state:!0}}}static getStubConfig(e){let t=Pe(e)[0]?.id;return t?{device_id:t}:{}}static getConfigElement(){return document.createElement("kinderarbeit-child-card-editor")}setConfig(e){let t=this._config;this._config=e,this._unsubscribe&&(t?.device_id!==e.device_id||t?.tts_engine!==e.tts_engine)&&this._subscribe()}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),ri(),this.hass&&this._config&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._releasePage?.(),this._unsubscribe?.(),this._unsubscribe=void 0,De()}_subscribe(){this._unsubscribe?.(),this._problem=void 0;let{device_id:e,tts_engine:t}=this._config;this._unsubscribe=je(this.hass,{type:"kinderarbeit/subscribe_child",...e&&{device_id:e},...t&&{tts_engine:t}},n=>this._receive(n),n=>{this._problem=this._t(n)})}_receive(e){if(!e.child){this._view=this._nextView=void 0,this._problem=this._t("child_gone");return}this._problem=void 0,this._stamped?this._nextView=e:this._show(e)}_show(e){let t=this._view;this._view=e,!(t?.child.id!==e.child.id||e.balance<=t.balance)&&e.today.entries[0]?.type!=="refund"&&this.updateComplete.then(()=>{let n=this.renderRoot.querySelector(".pts");n&&(Z()||n.animate([{scale:1.3},{scale:1}],{duration:400,easing:"ease-out"}),this._throwConfetti(n),ht(e.child.sound))})}_throwConfetti(e){let t=this.renderRoot.querySelector(".pts ha-icon");Se(this._view.child.confetti,e,t?Me(t):void 0)}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=N(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&this._config&&!this._unsubscribe&&this.isConnected&&this._subscribe(),this._sheet||this._shop){let t=this.renderRoot.querySelector("dialog");t&&!t.open&&(t.showModal(),this._releasePage=ze())}}async _call(e,t,n=!1){this._failure=void 0;try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1,n)??{}}catch(s){let a=await Re(this.hass,s);this._sheet||this._shop?this._failure=a:S(this,a);return}}async _once(e){if(!this._busy){this._busy=!0;try{await e()}finally{this._busy=!1}}}_finish(e){if(e.points_mode==="proposal"||e.photo){this._sheet={task:e,points:Math.min(e.points||3,e.max_points??9999)};return}this._once(()=>this._stamp(e))}async _stamp(e){this._stamped=e.id,Zt();let t=ci(Ii),[n]=await Promise.all([this._call("submit_task",{task_id:e.id,device_id:this._view.child.device_id}),ci(150)]);if(n){let a=this.renderRoot.querySelector(".go .seal");a&&this._throwConfetti(a),X(this._view.child.sound),await t}this._stamped=void 0;let s=this._nextView;this._nextView=void 0,s&&this._show(s)}_take(e){this._once(async()=>{let t={task_id:e.id,device_id:this._view.child.device_id};await this._call("claim_task",t)&&(this._selected=e.id,ht(this._view.child.sound))})}_giveBack(e){this._once(()=>this._call("release_task",{task_id:e.id,device_id:this._view.child.device_id}))}_select(e){this._selected=e.id,this.updateComplete.then(()=>this.renderRoot.querySelector(".big")?.scrollIntoView({block:"nearest",behavior:Z()?"auto":"smooth"}))}_handIn(e){e.preventDefault();let{task:t,points:n,proof:s}=this._sheet,a=new FormData(e.target),r=String(a.get("text")??"").trim(),c=e.target.querySelector(".press");this._once(async()=>{let h=this._view.child.device_id;this._failure=void 0;let u;try{s&&(u=await Wt(this.hass,s.blob))}catch(_){console.warn("Kinderarbeit:",le(_)),this._failure=this._t("photo_unsent");return}(t?await this._call("submit_task",{task_id:t.id,device_id:h,...r&&{text:r},...u&&{photo:u},...t.points_mode==="proposal"&&{points:n}}):await this._call("request_points",{device_id:h,text:r||this._t("see_photo"),points:n,...u&&{photo:u}}))&&(t&&c&&this._throwConfetti(c),X(this._view.child.sound),this._closeSheet())})}async _photograph(e){let t=e.target,n=t.files?.[0];if(t.value="",!!n){this._failure=void 0;try{let s=await Ut(n);if(!this._sheet)return;this._forgetPhoto(),this._sheet={...this._sheet,proof:{blob:s,url:URL.createObjectURL(s)}}}catch(s){console.warn("Kinderarbeit:",le(s)),this._failure=this._t("photo_failed")}}}_forgetPhoto(){this._sheet?.proof&&URL.revokeObjectURL(this._sheet.proof.url)}_buy(e){this._once(async()=>{let t=await this._call("buy_reward",{reward_id:e.id,device_id:this._view.child.device_id},!0);if(!t?.response||!this._shop)return;this._shop={offer:e,bought:t.response.status},X(this._view.child.sound),await this.updateComplete;let n=this.renderRoot.querySelector("dialog .picture");n&&this._throwConfetti(n)})}_closeSheet(){this.renderRoot.querySelector("dialog")?.close()}_keepFocus(e){e.target.closest("button")&&e.preventDefault()}_setPoints(e){let{task:t}=this._sheet,n=t?.max_points??9999;this._sheet={...this._sheet,points:Math.max(1,Math.min(n,Math.round(e)||1))}}async _read(e,t){let n=this._speech?.id===e;if(n&&this._speech.loading||(De(),this._speech=void 0,n))return;let s=this._view?.speech;if(!s)return S(this,this._t("no_voice"));let a={id:e,loading:!0};this._speech=a;try{await Yt(this.hass,s,t,()=>this._speech!==a?!1:(this._speech=a={id:e,loading:!1},!0))}catch(r){if(this._speech!==a)return;console.warn("Kinderarbeit:",le(r)),S(this,this._t("voice_failed"))}finally{this._speech===a&&(this._speech=void 0)}}_spoken(e){return[e.title,e.lock_reason?this._why(e):e.rejected?this._again(e):e.description,!e.lock_reason&&this._due(e),!e.lock_reason&&e.photo&&this._t("with_photo")].filter(Boolean).join(". ")}_again(e){return[this._t("again"),e.rejection_reason].filter(Boolean).join(": ")}_due(e){let t=Ie(e);return t&&this._t("until",{time:this._time(t)})}_why(e){return e.lock_reason==="missed"?this._t("missed"):e.lock_reason==="dependencies"?this._t("first",{titles:e.waits_for.join(", ")}):this._t("from",{time:this._time(e.available_from)})}_time(e){return j(this.hass,e)}_duration(e){return e>=3600?this._t("hours",{n:Math.round(e/360)/10}):this._t("minutes",{n:Math.round(e/60)})}render(){if(!this.hass)return p;let e=this._view;if(!e||this._problem)return l`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`;let{child:t}=e;return l`<ha-card
      style=${T({"--kid":D(t)})}
    >
      <header>
        <span class="badge">
          ${t.picture?l`<img src=${t.picture} alt="" />`:t.icon?l`<ha-icon .icon=${t.icon}></ha-icon>`:Ee(t.name)}
        </span>
        <div class="who">
          <h2>${t.name}</h2>
          ${He(this._t,e.progress)}
        </div>
        ${this._points(e)}
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks","mdi:format-list-checks")}
        ${this._tabButton("today","mdi:receipt-text")}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="today"?this._today(e.today):this._tasks(e)}
      </div>
      ${this._shop?this._shopDialog(e,this._shop):this._sheet?this._dialog(this._sheet):p}
    </ha-card>`}_points(e){let t=`${e.balance} ${e.currency.name}`,n=$({pts:!0,debt:e.balance<0});return!e.rewards.length&&!e.purchases.length?l`<span class=${n} aria-label=${t}>${this._amount(e.balance)}</span>`:l`<button
      class=${n}
      aria-label="${t}, ${this._t("shop")}"
      @click=${()=>{this._shop={}}}
    >
      ${this._amount(e.balance)}
      <span class="to-shop"><ha-icon icon="mdi:shopping"></ha-icon>${this._t("shop")}</span>
    </button>`}_amount(e){return l`<span class="amount"
      >${typeof e=="number"?R(e):e}<ha-icon
        .icon=${this._view.currency.icon}
      ></ha-icon
    ></span>`}_tabButton(e,t){return l`<button
      role="tab"
      aria-selected=${this._tab===e}
      @click=${()=>{this._tab=e}}
    >
      <ha-icon .icon=${t}></ha-icon>${this._t(e)}
    </button>`}_icon(e){return l`<ha-icon .icon=${e.icon??"mdi:clipboard-check-outline"}></ha-icon>`}_seal(){return l`<span class="seal" aria-hidden="true"
      ><ha-icon icon="mdi:check-bold"></ha-icon>${this._t("done")}</span
    >`}_color(e){return T({"--task":J(e.icon??e.title,Ke)})}_split(e){let t=[...e.tasks].sort(li);return{open:t.filter(n=>!n.lock_reason),locked:t.filter(n=>n.lock_reason)}}_allDone(e){return l`<div class="none">
      <ha-icon .icon=${Object.values(e.progress).some(Ve)?"mdi:party-popper":"mdi:sofa"}></ha-icon>
      ${this._t("all_done")}
    </div>`}_tasks(e){let{open:t,locked:n}=this._split(e),s=this._config?.big_icons?[...t,...n].find(a=>a.id===this._selected)??t[0]:void 0;return l`
      ${s?this._bigTicket(s):p}
      ${t.length?this._list(t,s):this._allDone(e)}
      ${e.pool.length?l`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${b(e.pool,a=>a.id,a=>this._note(a))}</div>
          </section>`:p}
      ${n.some(a=>a!==s)?l`<h3>${this._t("locked")}</h3>
            ${this._list(n,s)}`:p}
      ${this._addButton()}
    `}_list(e,t){if(!this._config?.big_icons)return b(e,s=>s.id,s=>this._ticket(s));let n=e.filter(s=>s!==t);return n.length?l`<div class="grid">
          ${b(n,s=>s.id,s=>this._tile(s))}
        </div>`:p}_sayButton(e,t,n){if(!this._config?.tts_engine)return p;let s=this._speech?.id===e?this._speech:void 0,a=!!s?.loading;return l`<button
      class=${$({say:!0,speaking:!!s&&!a})}
      aria-busy=${a}
      aria-label=${this._t("read_aloud",{title:t})}
      @click=${()=>this._read(e,n)}
    >
      <ha-icon icon="mdi:volume-high"></ha-icon>
      ${a?l`<span class="ring"></span>`:p}
    </button>`}_sayTask(e){return this._sayButton(e.id,e.title,this._spoken(e))}_worth(e){return e.lock_reason?p:e.points_mode==="proposal"?this._amount("?"):e.points?this._amount(e.points):p}_details(e){if(e.lock_reason)return l`<small
        ><ha-icon .icon=${this._lockIcon(e)}></ha-icon><span>${this._why(e)}</span></small
      >`;let t=[this._due(e),e.points_mode==="proposal"&&this._t("you_propose"),e.photo&&this._t("with_photo")].filter(Boolean);return l`${e.rejected?l`<small class="again">${this._again(e)}</small>`:e.description?l`<small class="how">${e.description}</small>`:p}
    ${e.mandatory||t.length?l`<small
          >${e.mandatory?l`<em>${this._t("must")}</em>`:p}
          ${t.join(" · ")}</small
        >`:p}`}_backButton(e){return e.from_pool&&!e.lock_reason?l`<button class="back" @click=${()=>this._giveBack(e)}>
          <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
        </button>`:p}_addButton(){return l`<button
      class="add"
      @click=${()=>{this._sheet={points:3}}}
    >
      <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
    </button>`}_tile(e){let t=!!e.lock_reason;return l`<button
      class=${$({tile:!0,off:t})}
      data-id=${e.id}
      style=${t?p:this._color(e)}
      @click=${()=>this._select(e)}
    >
      ${this._icon(e)}
      <span class="name">${e.title}</span>
      ${this._worth(e)}
      ${t?l`<span class="why"
            ><ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}</span
          >`:p}
    </button>`}_ticket(e){let t=!!e.lock_reason,n=this._worth(e);return l`<div data-id=${e.id}>
      <div
        class=${$({ticket:!0,off:t,missed:e.lock_reason==="missed",go:this._stamped===e.id})}
        style=${t?p:this._color(e)}
      >
        <span class="icon">${this._icon(e)}</span>
        <span class="text">
          <b>${e.title}</b>
          ${this._details(e)}
        </span>
        ${t?p:l`<span class="stub">
                ${n===p?l`<ha-icon
                      .icon=${e.photo?"mdi:camera":"mdi:check-bold"}
                    ></ha-icon>`:n}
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
        ${e.lock_reason?this._why(e):l`${this._t("take")}${e.points?this._amount(e.points):p}`}
      </button>
    </div>`}_bigTicket(e){let t=!!e.lock_reason;return l`<div>
      <div
        class=${$({big:!0,off:t,go:this._stamped===e.id})}
        style=${this._color(e)}
      >
        <div class="picture">${this._icon(e)} ${this._sayTask(e)}</div>
        <h3>${e.title}</h3>
        ${t?p:l`<div class="text">${this._details(e)}</div>`}
        ${this._worth(e)}
        <hr />
        ${t?l`<p class="locked">
              <ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}
            </p>`:l`<button class="press" @click=${()=>this._finish(e)}>
              <ha-icon .icon=${e.photo?"mdi:camera":"mdi:stamper"}></ha-icon
              >${this._t("done")}
            </button>`}
        ${this._seal()}
      </div>
      ${this._backButton(e)}
    </div>`}_today({total:e,entries:t}){return t.length?l`<div class="receipt">
      <h3>${this._t("today")}</h3>
      ${b(t,n=>n.id,n=>this._line(n))}
      <div class="sum"><span>${this._t("total")}</span>${this._amount(z(e))}</div>
    </div>`:l`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
      </div>`}_line(e){let t=e.points<0?"deduction":"bonus",n={task:"mdi:check-bold",request:"mdi:hand-heart",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:close-thick",missed:"mdi:close-thick",reversal:"mdi:undo-variant",waiting:"mdi:timer-sand",rejected:"mdi:thumb-down",purchase:"mdi:shopping",refund:"mdi:undo-variant"}[e.type],s={task:void 0,request:void 0,manual:e.title?this._t(t):void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),waiting:this._t("waiting"),rejected:this._t("rejected"),purchase:e.status==="pending"||e.status==="open"?this._purchaseStatus(e.status):this._t("purchase"),refund:this._t("refunded")}[e.type],a=e.type==="waiting"||!e.points,r=e.title??this._t(t),c=[s,e.note].filter(Boolean).join(": "),h=e.points&&`${a?e.points:z(e.points)} ${this._view.currency.name}`;return l`<div
      class=${$({line:!0,quiet:e.type==="waiting",minus:e.points<0&&e.type!=="purchase"})}
    >
      <time>${this._time(e.at)}</time>
      <ha-icon .icon=${e.icon??n}></ha-icon>
      <span>
        ${r} ${c?l`<small>${c}</small>`:p}
      </span>
      <b
        >${e.points?a?`(${e.points})`:z(e.points):l`<ha-icon
              .icon=${e.type==="task"?"mdi:check-bold":n}
            ></ha-icon>`}</b
      >
      ${this._sayButton(e.id,r,[r,c,h].filter(Boolean).join(". "))}
    </div>`}_dialogTop(e,t=p){return l`<div class="top">
      <h3>${e}</h3>
      ${t}
      <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
        <ha-icon icon="mdi:close-thick"></ha-icon>
      </button>
    </div>`}_purchaseStatus(e){return this._t(e==="pending"?"waiting":"to_redeem")}_closed(){this._releasePage?.(),this._forgetPhoto(),this._sheet=this._shop=this._failure=void 0}_problemLine(){return this._failure?l`<p class="failure" role="alert">${this._failure}</p>`:p}_shopDialog(e,{offer:t,bought:n}){return l`<dialog aria-label=${this._t("shop")} @close=${this._closed}>
      <div class="shop">
        ${n?this._bought(t,n):t?this._checkout(e,t):this._shelf(e)}
        ${this._problemLine()}
      </div>
    </dialog>`}_shelf(e){return l`${this._dialogTop(this._t("shop"),this._amount(e.balance))}
      ${e.rewards.length?l`<div class="shelf">
            ${b(e.rewards,({id:t})=>t,t=>this._offer(e,t))}
          </div>`:l`<p>${this._t("empty_shop")}</p>`}
      ${e.purchases.length?l`<h3>${this._t("your_purchases")}</h3>
            ${b(e.purchases,({id:t})=>t,({id:t,title:n,icon:s,status:a})=>l`<div class="bought">
                <ha-icon .icon=${s??qe}></ha-icon>
                <span><b>${n}</b><small>${this._purchaseStatus(a)}</small></span>
                ${this._sayButton(t,n,`${n}. ${this._purchaseStatus(a)}`)}
              </div>`)}`:p}`}_offer(e,t){let{id:n,title:s,description:a,icon:r,price:c}=t,h=c-e.balance,u=[s,a,`${c} ${e.currency.name}`,h>0&&this._t("missing_points",{n:h})];return l`<div
      class=${$({offer:!0,off:h>0})}
      style=${T({"--task":J(r??s,Ke)})}
    >
      <div class="picture">
        <ha-icon .icon=${r??qe}></ha-icon>
        ${this._sayButton(n,s,u.filter(Boolean).join(". "))}
      </div>
      <b>${s}</b>
      ${a?l`<small>${a}</small>`:p}
      ${h>0?l`<span class="saved" role="img" aria-label=${this._t("missing_points",{n:h})}
            ><i style=${T({width:`${100*Math.max(0,e.balance)/c}%`})}></i
            ><span>${this._t("missing_points",{n:h})}</span></span
          >`:p}
      <button
        class="take"
        ?disabled=${h>0}
        aria-label="${this._t("buy_for",{title:s})}: ${c} ${e.currency.name}"
        @click=${()=>{this._failure=void 0,this._shop={offer:t}}}
      >
        ${this._amount(c)}
      </button>
    </div>`}_checkout(e,t){let{id:n,title:s,icon:a,price:r,approval:c}=t,h=e.balance-r,u=h<0?this._t("missing_points",{n:`${-h} ${e.currency.name}`}):this._t("left_after",{n:`${h} ${e.currency.name}`}),d=c&&this._t("parents_agree");return l`${this._dialogTop(s)}
      <div
        class="picture"
        style=${T({"--task":J(a??s,Ke)})}
      >
        <ha-icon .icon=${a??qe}></ha-icon>
        ${this._sayButton(n,s,[s,`${r} ${e.currency.name}`,u,d].filter(Boolean).join(". "))}
      </div>
      <p>${u}${d?l`<br />${d}`:p}</p>
      <button
        class="press"
        ?disabled=${this._busy||h<0}
        @click=${()=>this._buy(t)}
      >
        ${this._t("buy")} ${this._amount(r)}
      </button>
      <button
        class="back"
        @click=${()=>{this._failure=void 0,this._shop={}}}
      >
        <ha-icon icon="mdi:arrow-left"></ha-icon>${this._t("back")}
      </button>`}_bought({id:e,title:t,icon:n},s){let a=this._t(`bought_${s}`);return l`${this._dialogTop(t)}
      <div
        class="picture"
        style=${T({"--task":J(n??t,Ke)})}
      >
        <ha-icon .icon=${n??qe}></ha-icon>
        ${this._sayButton(e,t,`${t}. ${a}`)}
      </div>
      <p>${a}</p>
      <button class="press" @click=${this._closeSheet}>${this._t("great")}</button>`}_camera(e){return l`<label class=${$({camera:!0,taken:!!e})}>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ?disabled=${this._busy}
        @change=${this._photograph}
      />
      ${e?l`<img src=${e.url} alt="" />`:p}
      <span
        ><ha-icon .icon=${e?"mdi:camera-retake":"mdi:camera"}></ha-icon
        >${this._t(e?"retake_photo":"take_photo")}</span
      >
    </label>`}_dialog({task:e,points:t,proof:n}){let s=e?.title??this._t("what_did_you_do"),a=!e||e.points_mode==="proposal";return l`<dialog
      aria-label=${s}
      @close=${this._closed}
    >
      <form @submit=${this._handIn}>
        ${this._dialogTop(s)}
        ${!e||e.photo||e.kind==="extra"?this._camera(n):p}
        ${a?l`<textarea
              name="text"
              rows="2"
              maxlength="500"
              ?required=${!e&&!n}
              aria-label=${this._t("details")}
              placeholder=${this._t(e?"example_task":"example_request")}
            ></textarea>`:p}
        ${a?l`<div class="steps" @mousedown=${this._keepFocus}>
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
                  max=${e?.max_points??p}
                  aria-label=${this._view.currency.name}
                  .value=${String(t)}
                  @change=${r=>this._setPoints(Number(r.target.value))}
                /><ha-icon .icon=${this._view.currency.icon}></ha-icon>
              </label>
              <button
                type="button"
                aria-label=${this._t("more")}
                @click=${()=>this._setPoints(t+1)}
              >
                <ha-icon icon="mdi:plus-thick"></ha-icon>
              </button>
            </div>`:p}
        <button class="press" ?disabled=${this._busy||e?.photo&&!n}>
          ${this._t("hand_in")}
        </button>
        ${this._problemLine()}
      </form>
    </dialog>`}};var We=class extends y{static{this.properties={hass:{attribute:!1},_config:{state:!0}}}setConfig(i){this._config=i}render(){if(!this.hass||!this._config)return p;let i=N(this.hass.language),e=[{name:"device_id",selector:{select:{mode:"dropdown",options:Pe(this.hass).map(s=>({value:s.id,label:s.name_by_user??s.name??"?"}))}}},{name:"big_icons",selector:{boolean:{}}},{name:"tts_engine",selector:{entity:{domain:"tts"}}}],t={device_id:i("card_child"),big_icons:i("card_big_icons"),tts_engine:i("card_tts")},n={device_id:i("card_child_help"),tts_engine:i("card_tts_help")};return l`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${e}
      .computeLabel=${s=>t[s.name]}
      .computeHelper=${s=>n[s.name]}
      @value-changed=${s=>{s.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s.detail.value},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};var M="pool",di="mdi:clipboard-check-outline",mt=8,Ge=class extends ee{constructor(){super(...arguments);this._command="kinderarbeit/subscribe_parent";this._logOpen=!1;this._shown=mt;this._changed={}}static{this.styles=[Q,Fe]}static{this.properties={_open:{state:!0},_logOpen:{state:!0},_shown:{state:!0},_changed:{state:!0}}}_approve(e){this._once(async()=>{for(let{id:t,points:n}of e){let s=this._changed[t];if(s===void 0&&n===null){S(this,this._t("points_missing"));continue}await this._call("approve_submission",{submission_id:t,...s!==void 0&&{points:s}})}})}_reject(e,t,{work:n,deadline:s,canRepeat:a,revoke:r}){let c=!!s&&Date.parse(s)<=Date.now();this._sheet={kind:"reject",id:e,title:t,work:n,revoke:r,canRepeat:a,late:c,final:!1}}_tickOff(e){this._once(async()=>{let t=await this._call("submit_task",{task_id:e.id,...e.points_mode==="proposal"&&{points:e.points}},!0);t?.response&&(t.response.status==="pending"&&await this._call("approve_submission",{submission_id:t.response.id}),this._close())})}_delete(e){this._once(async()=>{await this._call("delete_task",{task_id:e.id})&&(this._close(),S(this,this._t("deleted",{title:e.title})))})}_shared(e){let[t,...n]=this._view.children.filter(s=>e.includes(s.device_id)).map(s=>new Map(s.tasks.filter(a=>a.lock_reason!=="missed").map(a=>[a.template??a.id,a.title])));return[...t??[]].filter(([s])=>n.every(a=>a.has(s))).map(([s,a])=>({key:s,title:a}))}_create(e){let{targets:t,template:n,draft:s,again:a}=e;if(!t.length){this._failure=this._t("choose_target");return}let r=t.includes(M),c=r?[]:this._shared(t).map(({key:u})=>u),h=t.length===1?this._view.children.find(u=>u.device_id===t[0])?.tasks:void 0;this._once(async()=>{let u=await this._call("create_task",{...this._taskData({...s,repeatable:s.repeatable&&!r,claim_timeout:r?s.claim_timeout:null,depends_on:s.depends_on.filter(d=>c.includes(d)).map(d=>h?.find(_=>_.template===d)?.id??d)}),...n&&{template:n},...a&&{allow_duplicate:!0},...r?{pool:r}:{device_id:t}},!0);if(u?.response){if(!u.response.created.length){this._failure=this._t("exists",{title:s.title}),this._sheet={...e,again:!0};return}this._close(),S(this,this._t("created",{titles:s.title}))}})}_submitSheet(e){e.preventDefault();let t=this._sheet,n=new FormData(e.target),s=r=>String(n.get(r)??"").trim(),a=(r,c=r)=>s(r)&&{[c]:s(r)};t.kind==="points"?this._finish("add_points",{device_id:t.kid.device_id,points:t.take?-t.points:t.points,reason:s("reason")}):t.kind==="reject"?this._finish("reject_submission",{submission_id:t.id,...a("reason"),...a("deadline","new_deadline"),...t.final&&{final:!0}}):t.kind==="photo"?this._close():t.kind==="refund"?this._finish("refund_purchase",{purchase_id:t.id,...a("reason")}):t.kind==="new"?this._create(t):this._finish("update_task",{task_id:t.task.id,deadline:s("deadline")})}_content(e){let t=e.approvals.filter(s=>s.asked),n=t.length+e.purchases.length;return l`<header>
        <ha-icon icon="mdi:shield-account"></ha-icon>
        <h2>${this._t("parents")}</h2>
        ${n?l`<span class="count">${n}</span>`:p}
      </header>
      <section class="urgent">
        ${n?p:l`<p class="calm">
              <ha-icon icon="mdi:check-circle"></ha-icon>${this._t("nothing_to_do")}
            </p>`}
        ${b(t,({id:s})=>s,s=>this._approval(s))}
        ${t.length>1?l`<button class="wide" @click=${()=>this._approve(t)}>
              <ha-icon icon="mdi:check-all"></ha-icon>${this._t("approve_all",{n:t.length})}
            </button>`:p}
        ${b(e.purchases,({id:s})=>s,s=>this._purchase(s))}
        ${b(e.approvals.filter(s=>!s.asked),({id:s})=>s,s=>this._approval(s))}
      </section>
      <section>
        <h3>${this._t("children")}</h3>
        ${e.children.length?b(e.children,({id:s})=>s,s=>this._kid(s)):l`<p>${this._t("no_children")}</p>`}
        ${e.children.length?l`${this._board(e.pool)}
              <button class="wide" @click=${this._newTask}>
                <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
              </button>`:p}
      </section>
      <section>
        <button
          class="fold"
          aria-expanded=${this._logOpen}
          @click=${()=>{this._logOpen=!this._logOpen,this._shown=mt}}
        >
          <h3>${this._t("log")}</h3>
          <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
        </button>
        ${this._logOpen?e.log.length?this._log(e.log):l`<p>${this._t("nothing_yet")}</p>`:p}
      </section>
`}_kidOf(e){return this._view.children.find(t=>t.id===e)}_approval(e){let{id:t,title:n,text:s,photo:a,points:r,proposed:c,automatic:h,at:u}=e,d=this._kidOf(e.child_id),_=this._changed[t]??r,f=[d?.name,j(this.hass,u),h&&this._t("by_deadline"),r!==null&&(c?this._t("suggested",{n:r}):_!==r&&this._t("original_points",{n:r}))].filter(Boolean);return l`<article>
      ${this._face(d)}
      <div class="what">
        <b>${n}</b>
        <small>${this._tag(e.kind)}${f.join(" · ")}</small>
        ${e.asked?p:l`<small
              ><span class="tag robot"
                ><ha-icon icon="mdi:timer-sand"></ha-icon>${this._t("waits_automation")}</span
              ></small
            >`}
        ${s?l`<q>${s}</q>`:p}
      </div>
      ${a?l`<button
            class="proof"
            aria-label=${this._t("photo_of",{title:n})}
            @click=${()=>this._showPhoto(n,a)}
          >
            <kinderarbeit-photo .hass=${this.hass} .path=${a}></kinderarbeit-photo>
          </button>`:p}
      <div class="decide">
        ${this._stepper(_??0,0,m=>{this._changed={...this._changed,[t]:m}})}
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
    </article>`}_showPhoto(e,t){this._sheet={kind:"photo",title:e,path:t}}_purchase({id:e,child_id:t,title:n,icon:s,price:a,status:r,failed:c,at:h}){let u=this._kidOf(t),d=r==="pending",_=m=>{this._once(()=>this._call(m,{purchase_id:e}))},f=this._t(d?"reject":"refund");return l`<article>
      ${this._face(u)}
      <div class="what">
        <b>${n}</b>
        <small
          ><span class="tag"
            ><ha-icon .icon=${s??"mdi:shopping"}></ha-icon>${this._t("shop")}</span
          >${[u?.name,j(this.hass,h)].filter(Boolean).join(" · ")}</small
        >
        <small
          >${this._t(c?"script_failed":d?"wants_to_buy":"bought_this")}</small
        >
      </div>
      ${this._amount(a)}
      <div class="decide">
        <button
          class="no"
          title=${f}
          aria-label="${f}: ${n}"
          @click=${()=>{this._sheet={kind:"refund",id:e,title:n,price:a,kid:u,pending:d}}}
        >
          <ha-icon .icon=${d?"mdi:close-thick":"mdi:undo-variant"}></ha-icon>
        </button>
        <button
          class="yes"
          aria-label="${this._t(d?"approve":"redeemed")}: ${n}"
          @click=${()=>_(d?"approve_purchase":"redeem_purchase")}
        >
          <ha-icon icon="mdi:check-bold"></ha-icon>${this._t(d?"approve":"redeemed")}
        </button>
      </div>
    </article>`}_toggle(e){this._open=this._open===e?void 0:e}_kid(e){let t=this._open===e.id;return l`<div class="kid" style=${T({"--kid":D(e)})}>
      <button class="row" aria-expanded=${t} @click=${()=>this._toggle(e.id)}>
        ${this._face(e)}
        <span class="what">
          <b>${e.name}</b>
          <small>${ut(this._t,e.progress)||this._t("no_tasks")}</small>
          ${He(this._t,e.progress)}
        </span>
        <span class=${$({balance:!0,debt:e.balance<0})}
          >${this._amount(R(e.balance))}</span
        >
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${t?this._tasks(e.tasks,e):p}
      <div class="controls">
        <button
          @click=${()=>{this._sheet={kind:"points",kid:e,points:1,take:!1}}}
        >
          <ha-icon icon="mdi:plus-minus-variant"></ha-icon>${this._view.currency.name}
        </button>
      </div>
    </div>`}_newTask(){let{children:e}=this._view;this._sheet={kind:"new",targets:e.length===1?[e[0].device_id]:[],draft:de}}_board(e){let t=this._open===M;return l`<div class="kid board">
      <button
        class="row"
        aria-expanded=${t}
        ?disabled=${!e.length}
        @click=${()=>this._toggle(M)}
      >
        ${this._face()}
        <span class="what"><b>${this._t("board")}</b></span>
        <span class="balance">${e.length}</span>
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${t?this._tasks(e):p}
    </div>`}_tasks(e,t){return e.length?l`<div class="tasks">
      ${b(e,({id:n})=>n,n=>l`<button
          class=${$({task:!0,off:!!n.lock_reason})}
          @click=${()=>{this._sheet={kind:"task",task:n,kid:t}}}
        >
          <ha-icon .icon=${n.icon??di}></ha-icon>
          <span class="what">
            <span>${n.title}</span>
            ${this._facts(n,t)}
          </span>
          ${n.points?this._amount(n.points):p}
        </button>`)}
    </div>`:l`<p class="tasks">${this._t("all_done")}</p>`}_facts(e,t){let n=r=>j(this.hass,r),s=[e.lock_reason==="missed"&&this._t("missed"),e.lock_reason==="dependencies"&&this._t("first",{titles:e.waits_for.join(", ")}),e.lock_reason==="not_yet_available"&&this._t("from",{time:n(e.available_from)}),e.deadline&&e.lock_reason!=="missed"&&this._t("until",{time:n(e.deadline)})].filter(Boolean),a=e.kind==="pool"&&!t?p:this._tag(e.kind);return s.length||a!==p?l`<small>${a}${s.join(" · ")}</small>`:p}_log(e){let t=this.hass,n=e.slice(0,this._shown);return l`${b(n,({id:s})=>s,(s,a)=>l`${a&&re(t,s.at,n[a-1].at)?p:l`<h4>${this._day(s.at)}</h4>`}${this._line(s)}`)}
    ${e.length>n.length?l`<button
          class="wide"
          @click=${()=>{this._shown+=3*mt}}
        >
          ${this._t("show_more")}
        </button>`:p}`}_day(e){let t=this.hass,n=Date.now();return re(t,e,new Date(n))?this._t("today"):re(t,e,new Date(n-864e5))?this._t("yesterday"):Y(t,e,{weekday:"long",day:"numeric",month:"long"})}_line(e){let t=this._kidOf(e.child_id),n=this._t(e.points<0?"deduction":"bonus"),s={task:void 0,request:void 0,manual:e.title?n:void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),rejected:this._t("rejected"),purchase:this._t("purchase"),refund:this._t("refunded")}[e.type],a={task:"mdi:check-bold",request:"mdi:check-bold",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:clock-alert",missed:"mdi:clock-alert",reversal:"mdi:undo-variant",rejected:"mdi:close-thick",purchase:"mdi:shopping",refund:"mdi:undo-variant"}[e.type],{purchase_id:r,title:c}=e,u=e.type==="purchase"||["task","request","manual"].includes(e.type)&&e.points>=0?"good":"bad",d=[s,e.note].filter(Boolean).join(": ");return l`<div class="line">
      <span class="type ${u}"
        ><ha-icon .icon=${a}></ha-icon
      ></span>
      <span class="what">
        <span>${e.title??n}</span>
        <small class="facts"
          >${this._tag(e.kind)}<span
            >${[t?.name,rt(this.hass,e.at)].filter(Boolean).join(" · ")}</span
          >${e.actor?this._actor(e.actor,t):p}</small
        >
        ${d?l`<small>${d}</small>`:p}
      </span>
      ${e.points?l`<span class=${$({minus:e.points<0})}
            >${this._amount(z(e.points))}</span
          >`:p}
      ${e.photo?l`<button
            class="undo"
            aria-label=${this._t("photo_of",{title:c??""})}
            title=${this._t("photo_of",{title:c??""})}
            @click=${()=>this._showPhoto(c??"",e.photo)}
          >
            <ha-icon icon="mdi:image"></ha-icon>
          </button>`:p}
      ${e.submission_id?l`<button
            class="undo"
            aria-label="${this._t("revoke")}: ${e.title}"
            title=${this._t("revoke")}
            @click=${()=>this._reject(e.submission_id,e.title??"",{work:e.kind,deadline:e.deadline,canRepeat:e.can_repeat,revoke:!0})}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:p}
      ${r&&e.status!=="refunded"?l`<button
            class="undo"
            aria-label="${this._t("refund")}: ${c}"
            title=${this._t("refund")}
            @click=${()=>{this._sheet={kind:"refund",id:r,title:c??"",price:-e.points,kid:t,pending:e.status==="pending"}}}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:p}
    </div>`}_actor(e,t){let n=e.type==="user",s=e.name??this._t(n?"someone":e.type),a=n?this._face({...e,name:s}):l`<ha-icon
          .icon=${e.type==="time"?"mdi:clock-outline":"mdi:robot"}
        ></ha-icon>`,r=n&&e.id===t?.id;return l`<span class="actor" role="img" aria-label=${this._t("by",{name:s})}
      >${a}${r?p:s}</span
    >`}_form(e){switch(e.kind){case"points":return this._pointsForm(e);case"new":return this._newForm(e);case"task":return this._taskForm(e);case"photo":return[e.title,l`<kinderarbeit-photo
            class="full"
            .hass=${this.hass}
            .path=${e.path}
            .alt=${this._t("photo_of",{title:e.title})}
          ></kinderarbeit-photo>`];case"refund":return this._refundForm(e);default:return this._rejectForm(e)}}_pointsForm(e){let t=n=>{this._sheet={...e,...n}};return[this._t("points_for",{points:this._view.currency.name,name:e.kid.name}),l`<div class="chips two">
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
          ${this._amount(z(e.take?-e.points:e.points))}
        </button>`]}_newForm(e){let{children:t,templates:n}=this._view,{targets:s,draft:a}=e,r=h=>{this._failure=void 0,this._sheet={...e,again:!1,...h}},c=s.filter(h=>h!==M);return[this._t("task_for"),l`<div class="chips" role="group" aria-label=${this._t("whom")}>
          ${t.map(h=>this._choice(l`${this._face(h)}${h.name}`,s.includes(h.device_id),()=>r({targets:U(c,h.device_id)})))}
          ${this._choice(l`${this._face()}${this._t("board")}`,s.includes(M),()=>r({targets:s.includes(M)?[]:[M]}))}
        </div>
        ${n.length?l`<h4>${this._t("from_template")}</h4>
              <div class="chips scroll">
                ${n.map(({key:h,...u})=>{let d=h===e.template;return this._choice(l`<ha-icon .icon=${u.icon??di}></ha-icon>${u.title}`,d,()=>r(d?{template:void 0,draft:de}:{template:h,draft:u}))})}
              </div>`:p}
        ${this._taskFields(a,h=>r({draft:{...a,...h}}),{after:this._shared(s),pool:s.includes(M),timeout:s.includes(M)})}
        <button class="solid">${this._t(e.again?"create_anyway":"create")}</button>`]}_taskForm({task:e,kid:t}){let n=e.lock_reason==="missed",s=this._view.children.filter(r=>r.id!==t?.id),a=r=>this._finish("assign_task",{task_id:e.id,...r});return[e.title,l`${e.description?l`<p>${e.description}</p>`:p}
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
                  </button>`:p}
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
                    </button>`:p}
              </div>`}
        <button type="button" class="wide danger" @click=${()=>this._delete(e)}>
          <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
        </button>`]}_refundForm(e){let{title:t,price:n,kid:s,pending:a}=e;return[this._t(a?"reject_final_title":"refund_title",{title:t}),l`<p>
          ${this._t("refund_hint",{name:s?.name??"",n:`${n} ${this._view.currency.name}`})}
        </p>
        <label>${this._t("reason")}<input name="reason" maxlength="200" /></label>
        <button class="solid danger">${this._t(a?"reject":"refund")}</button>`]}_rejectForm(e){let t=h=>l`<button
        type="button"
        class="chip"
        @click=${()=>{this.renderRoot.querySelector("[name=reason]").value=h}}
      >
        ${h}
      </button>`,n=e.work==="extra",s=e.canRepeat&&!e.final,a=h=>{this._sheet={...e,final:h}},r=n?s?["say_more","too_many"]:["goes_without_saying","not_agreed"]:s?["not_good","do_again"]:["not_done","too_long"],c=s?"give_back_to_child":e.revoke?"revoke":"reject";return[this._t(s?"reject_title":"reject_final_title",{title:e.title}),l`${e.canRepeat?l`<div class="chips two">
              ${this._choice(this._t(n?"rework":"back_to_child"),s,()=>a(!1))}
              ${this._choice(this._t("no_second_try"),!s,()=>a(!0))}
            </div>`:p}
        <label
          >${this._t(s?n?"rework_why":"reject_why":"reason")}<input name="reason" maxlength="200" />
        </label>
        <div class="chips">
          ${r.map(h=>t(this._t(h)))}
        </div>
        ${s&&!n?l`<label
              >${this._t(e.late?"deadline_needed":"again_until")}
              <input type="time" name="deadline" ?required=${e.late} />
            </label>`:p}
        ${e.canRepeat&&!s&&!n?l`<small>${this._t("final_hint")}</small>`:p}
        <button class=${s?"solid":"solid danger"}>${this._t(c)}</button>`]}};var he=navigator.language.startsWith("de");customElements.get("kinderarbeit-child-card-editor")||customElements.define("kinderarbeit-child-card-editor",We);customElements.get("kinderarbeit-photo")||customElements.define("kinderarbeit-photo",Be);Ce({type:"kinderarbeit-child-card",name:"Kinderarbeit",description:he?"Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag.":"A child's punch card: tasks, notice board and the day.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},Ue);Ce({type:"kinderarbeit-parent-card",name:he?"Kinderarbeit für Eltern":"Kinderarbeit for parents",description:he?"Freigaben, alle Kinder auf einen Blick und was passiert ist.":"Approvals, all children at a glance and what happened.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},Ge);Ce({type:"kinderarbeit-admin-card",name:he?"Kinderarbeit Verwaltung":"Kinderarbeit setup",description:he?"Kinder, Vorlagen und Gruppen einrichten.":"Set up children, templates and groups.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},Le);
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
