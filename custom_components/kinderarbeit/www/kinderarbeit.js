var I=globalThis,q=I.ShadowRoot&&(I.ShadyCSS===void 0||I.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,re=Symbol(),ke=new WeakMap,j=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==re)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(q&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=ke.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ke.set(e,t))}return t}toString(){return this.cssText}},Ae=n=>new j(typeof n=="string"?n:n+"",void 0,re),ae=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((i,s,o)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[o+1],n[0]);return new j(e,n,re)},Te=(n,t)=>{if(q)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=I.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,n.appendChild(i)}},le=q?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return Ae(e)})(n):n;var{is:ct,defineProperty:ht,getOwnPropertyDescriptor:pt,getOwnPropertyNames:ut,getOwnPropertySymbols:mt,getPrototypeOf:ft}=Object,K=globalThis,Se=K.trustedTypes,gt=Se?Se.emptyScript:"",_t=K.reactiveElementPolyfillSupport,U=(n,t)=>n,de={toAttribute(n,t){switch(t){case Boolean:n=n?gt:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},Ee=(n,t)=>!ct(n,t),Ce={attribute:!0,type:String,converter:de,reflect:!1,useDefault:!1,hasChanged:Ee};Symbol.metadata??=Symbol("metadata"),K.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Ce){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&ht(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:o}=pt(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let l=s?.call(this);o?.call(this,r),this.requestUpdate(t,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ce}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let t=ft(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let e=this.properties,i=[...ut(e),...mt(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(le(s))}else t!==void 0&&e.push(le(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Te(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:de).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=i.getPropertyOptions(s),r=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:de;this._$Em=s;let l=r.fromAttribute(e,o.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(t,e,i,s=!1,o){if(t!==void 0){let r=this.constructor;if(s===!1&&(o=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??Ee)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:o},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),o!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,o]of i){let{wrapped:r}=o,l=this[s];r!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,o,l)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[U("elementProperties")]=new Map,v[U("finalized")]=new Map,_t?.({ReactiveElement:v}),(K.reactiveElementVersions??=[]).push("2.1.2");var he=globalThis,Pe=n=>n,F=he.trustedTypes,Me=F?F.createPolicy("lit-html",{createHTML:n=>n}):void 0,pe="$lit$",x=`lit$${Math.random().toFixed(9).slice(2)}$`,ue="?"+x,bt=`<${ue}>`,C=document,V=()=>C.createComment(""),N=n=>n===null||typeof n!="object"&&typeof n!="function",me=Array.isArray,Ue=n=>me(n)||typeof n?.[Symbol.iterator]=="function",ce=`[ 	
\f\r]`,D=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Re=/-->/g,ze=/>/g,T=RegExp(`>|${ce}(?:([^\\s"'>=/]+)(${ce}*=${ce}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),He=/'/g,Oe=/"/g,De=/^(?:script|style|textarea|title)$/i,fe=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),c=fe(1),Ot=fe(2),jt=fe(3),_=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),je=new WeakMap,S=C.createTreeWalker(C,129);function Ve(n,t){if(!me(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Me!==void 0?Me.createHTML(t):t}var Ne=(n,t)=>{let e=n.length-1,i=[],s,o=t===2?"<svg>":t===3?"<math>":"",r=D;for(let l=0;l<e;l++){let a=n[l],p,m,d=-1,u=0;for(;u<a.length&&(r.lastIndex=u,m=r.exec(a),m!==null);)u=r.lastIndex,r===D?m[1]==="!--"?r=Re:m[1]!==void 0?r=ze:m[2]!==void 0?(De.test(m[2])&&(s=RegExp("</"+m[2],"g")),r=T):m[3]!==void 0&&(r=T):r===T?m[0]===">"?(r=s??D,d=-1):m[1]===void 0?d=-2:(d=r.lastIndex-m[2].length,p=m[1],r=m[3]===void 0?T:m[3]==='"'?Oe:He):r===Oe||r===He?r=T:r===Re||r===ze?r=D:(r=T,s=void 0);let f=r===T&&n[l+1].startsWith("/>")?" ":"";o+=r===D?a+bt:d>=0?(i.push(p),a.slice(0,d)+pe+a.slice(d)+x+f):a+x+(d===-2?l:f)}return[Ve(n,o+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},L=class n{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let o=0,r=0,l=t.length-1,a=this.parts,[p,m]=Ne(t,e);if(this.el=n.createElement(p,i),S.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=S.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(pe)){let u=m[r++],f=s.getAttribute(d).split(x),g=/([.?@])?(.*)/.exec(u);a.push({type:1,index:o,name:g[2],strings:f,ctor:g[1]==="."?G:g[1]==="?"?Z:g[1]==="@"?Y:P}),s.removeAttribute(d)}else d.startsWith(x)&&(a.push({type:6,index:o}),s.removeAttribute(d));if(De.test(s.tagName)){let d=s.textContent.split(x),u=d.length-1;if(u>0){s.textContent=F?F.emptyScript:"";for(let f=0;f<u;f++)s.append(d[f],V()),S.nextNode(),a.push({type:2,index:++o});s.append(d[u],V())}}}else if(s.nodeType===8)if(s.data===ue)a.push({type:2,index:o});else{let d=-1;for(;(d=s.data.indexOf(x,d+1))!==-1;)a.push({type:7,index:o}),d+=x.length-1}o++}}static createElement(t,e){let i=C.createElement("template");return i.innerHTML=t,i}};function E(n,t,e=n,i){if(t===_)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,o=N(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(n),s._$AT(n,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=E(n,s._$AS(n,t.values),s,i)),t}var W=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??C).importNode(e,!0);S.currentNode=s;let o=S.nextNode(),r=0,l=0,a=i[0];for(;a!==void 0;){if(r===a.index){let p;a.type===2?p=new M(o,o.nextSibling,this,t):a.type===1?p=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(p=new J(o,this,t)),this._$AV.push(p),a=i[++l]}r!==a?.index&&(o=S.nextNode(),r++)}return S.currentNode=C,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},M=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=E(this,t,e),N(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==_&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ue(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&N(this._$AH)?this._$AA.nextSibling.data=t:this.T(C.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=L.createElement(Ve(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let o=new W(s,this),r=o.u(this.options);o.p(e),this.T(r),this._$AH=o}}_$AC(t){let e=je.get(t.strings);return e===void 0&&je.set(t.strings,e=new L(t)),e}k(t){me(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let o of t)s===e.length?e.push(i=new n(this.O(V()),this.O(V()),this,this.options)):i=e[s],i._$AI(o),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Pe(t).nextSibling;Pe(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,o){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(t,e=this,i,s){let o=this.strings,r=!1;if(o===void 0)t=E(this,t,e,0),r=!N(t)||t!==this._$AH&&t!==_,r&&(this._$AH=t);else{let l=t,a,p;for(t=o[0],a=0;a<o.length-1;a++)p=E(this,l[i+a],e,a),p===_&&(p=this._$AH[a]),r||=!N(p)||p!==this._$AH[a],p===h?t=h:t!==h&&(t+=(p??"")+o[a+1]),this._$AH[a]=p}r&&!s&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},G=class extends P{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},Z=class extends P{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},Y=class extends P{constructor(t,e,i,s,o){super(t,e,i,s,o),this.type=5}_$AI(t,e=this){if((t=E(this,t,e,0)??h)===_)return;let i=this._$AH,s=t===h&&i!==h||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==h&&(i===h||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},J=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){E(this,t)}},Le={M:pe,P:x,A:ue,C:1,L:Ne,R:W,D:Ue,V:E,I:M,H:P,N:Z,U:Y,B:G,F:J},vt=he.litHtmlPolyfillSupport;vt?.(L,M),(he.litHtmlVersions??=[]).push("3.3.3");var Be=(n,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let o=e?.renderBefore??null;i._$litPart$=s=new M(t.insertBefore(V(),o),o,void 0,e??{})}return s._$AI(n),s};var ge=globalThis,y=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Be(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};y._$litElement$=!0,y.finalized=!0,ge.litElementHydrateSupport?.({LitElement:y});var xt=ge.litElementPolyfillSupport;xt?.({LitElement:y});(ge.litElementVersions??=[]).push("4.2.2");var R={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},z=n=>(...t)=>({_$litDirective$:n,values:t}),$=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var w=z(class extends ${constructor(n){if(super(n),n.type!==R.ATTRIBUTE||n.name!=="class"||n.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(n){return" "+Object.keys(n).filter(t=>n[t]).join(" ")+" "}update(n,[t]){if(this.st===void 0){this.st=new Set,n.strings!==void 0&&(this.nt=new Set(n.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}let e=n.element.classList;for(let i of this.st)i in t||(e.remove(i),this.st.delete(i));for(let i in t){let s=!!t[i];s===this.st.has(i)||this.nt?.has(i)||(s?(e.add(i),this.st.add(i)):(e.remove(i),this.st.delete(i)))}return _}});var{I:yt}=Le,Ie=n=>n;var qe=()=>document.createComment(""),H=(n,t,e)=>{let i=n._$AA.parentNode,s=t===void 0?n._$AB:t._$AA;if(e===void 0){let o=i.insertBefore(qe(),s),r=i.insertBefore(qe(),s);e=new yt(o,r,n,n.options)}else{let o=e._$AB.nextSibling,r=e._$AM,l=r!==n;if(l){let a;e._$AQ?.(n),e._$AM=n,e._$AP!==void 0&&(a=n._$AU)!==r._$AU&&e._$AP(a)}if(o!==s||l){let a=e._$AA;for(;a!==o;){let p=Ie(a).nextSibling;Ie(i).insertBefore(a,s),a=p}}}return e},k=(n,t,e=n)=>(n._$AI(t,e),n),$t={},Ke=(n,t=$t)=>n._$AH=t,Fe=n=>n._$AH,Q=n=>{n._$AR(),n._$AA.remove()};var We=(n,t,e)=>{let i=new Map;for(let s=t;s<=e;s++)i.set(n[s],s);return i},A=z(class extends ${constructor(n){if(super(n),n.type!==R.CHILD)throw Error("repeat() can only be used in text expressions")}dt(n,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let s=[],o=[],r=0;for(let l of n)s[r]=i?i(l,r):r,o[r]=e(l,r),r++;return{values:o,keys:s}}render(n,t,e){return this.dt(n,t,e).values}update(n,[t,e,i]){let s=Fe(n),{values:o,keys:r}=this.dt(t,e,i);if(!Array.isArray(s))return this.ut=r,o;let l=this.ut??=[],a=[],p,m,d=0,u=s.length-1,f=0,g=o.length-1;for(;d<=u&&f<=g;)if(s[d]===null)d++;else if(s[u]===null)u--;else if(l[d]===r[f])a[f]=k(s[d],o[f]),d++,f++;else if(l[u]===r[g])a[g]=k(s[u],o[g]),u--,g--;else if(l[d]===r[g])a[g]=k(s[d],o[g]),H(n,a[g+1],s[d]),d++,g--;else if(l[u]===r[f])a[f]=k(s[u],o[f]),H(n,s[d],s[u]),u--,f++;else if(p===void 0&&(p=We(r,f,g),m=We(l,d,u)),p.has(l[d]))if(p.has(l[u])){let b=m.get(r[f]),oe=b!==void 0?s[b]:null;if(oe===null){let we=H(n,s[d]);k(we,o[f]),a[f]=we}else a[f]=k(oe,o[f]),H(n,s[d],oe),s[b]=null;f++}else Q(s[u]),u--;else Q(s[d]),d++;for(;f<=g;){let b=H(n,a[g+1]);k(b,o[f]),a[f++]=b}for(;d<=u;){let b=s[d++];b!==null&&Q(b)}return this.ut=r,Ke(n,a),_}});var Ge="important",wt=" !"+Ge,_e=z(class extends ${constructor(n){if(super(n),n.type!==R.ATTRIBUTE||n.name!=="style"||n.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(n){return Object.keys(n).reduce((t,e)=>{let i=n[e];return i==null?t:t+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${i};`},"")}update(n,[t]){let{style:e}=n.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let i of this.ft)t[i]==null&&(this.ft.delete(i),i.includes("-")?e.removeProperty(i):e[i]=null);for(let i in t){let s=t[i];if(s!=null){this.ft.add(i);let o=typeof s=="string"&&s.endsWith(wt);i.includes("-")||o?e.setProperty(i,o?s.slice(0,-11):s,o?Ge:""):e[i]=s}}return _}});var Ze=ae`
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
  button.ticket:active {
    transform: scale(0.97) rotate(-0.6deg);
  }
  button.ticket:focus-visible {
    outline-offset: -4px;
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
  .ticket .icon img {
    width: 58px;
    height: 100%;
    max-height: 90px;
    border-radius: 10px 0 0 10px;
    object-fit: cover;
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
  .off img {
    opacity: 0.5;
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
  .note > img {
    width: 100%;
    height: 72px;
    object-fit: cover;
  }
  .note small {
    color: #46505f;
  }
  .note::before,
  .pin::before {
    position: absolute;
    top: -6px;
    left: calc(50% - 8px);
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ff9d92, #c4261c 60%);
    content: "";
  }
  .note button {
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
  .note button .amount {
    color: var(--yellow);
  }
  .note button:disabled {
    background: none;
    color: #46505f;
    cursor: default;
  }
  .note button:active:enabled {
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
    -webkit-mask: var(--punched);
    mask: var(--punched);
  }
  .big h3 {
    margin-top: 4px;
    font-size: 27px;
    text-align: center;
    overflow-wrap: anywhere;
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
  .picture > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .picture > ha-icon {
    animation: sway 2.4s infinite;
  }
  .say,
  .undo {
    position: absolute;
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: #fff;
    color: var(--dark);
    font-size: 30px;
  }
  .say {
    right: 10px;
    bottom: 10px;
  }
  .speaking .say {
    animation: sway 0.5s infinite;
  }
  .undo {
    top: 28px;
    left: 26px;
  }
  .press {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 82px;
    margin-bottom: 7px;
    border-radius: 14px;
    background: #c4322a;
    box-shadow: 0 7px 0 #7d1a14;
    color: #fff;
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
    grid-template-columns: repeat(auto-fill, minmax(min(96px, 30%), 1fr));
    gap: 14px 11px;
    padding-top: 4px;
  }
  .grid button {
    position: relative;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 3px;
    min-height: 92px;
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
  .grid img {
    width: 56px;
    height: 48px;
    border-radius: 6px;
    object-fit: cover;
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
  .grid .off > .lock {
    position: absolute;
    top: 6px;
    right: 6px;
    font-size: 19px;
  }
  .grid .pin {
    border: 0;
    border-radius: 2px;
    background: #fff3b0;
    color: var(--dark);
    rotate: -2deg;
  }
  .grid .pin > ha-icon {
    color: #a94305;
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
  .line time {
    min-width: 40px;
    color: var(--muted);
    font-size: 14px;
  }
  .line ha-icon {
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
  .simple dialog .press {
    font-size: 44px;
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
  }
`;var kt=[["Grandstander","800","grandstander-latin-800-normal"],["Rubik","500","rubik-latin-500-normal"],["Rubik","700","rubik-latin-700-normal"]],Ye=!1;function Je(){if(!Ye){Ye=!0;for(let[n,t,e]of kt){let i=new URL(`fonts/${e}.woff2`,import.meta.url).href;document.fonts.add(new FontFace(`Kinderarbeit ${n}`,`url("${i}")`,{weight:t,display:"swap"}))}}}function Qe(n,t){customElements.get(n.type)||(customElements.define(n.type,t),(window.customCards??=[]).push(n))}function Xe(n){return Object.values(n.devices??{}).find(t=>t?.identifiers.some(([e,i])=>e==="kinderarbeit"&&i!==t.primary_config_entry))?.id}function be(n){return n&&typeof n=="object"&&"message"in n?String(n.message):String(n)}function X(n,t){n.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:t},bubbles:!0,composed:!0}))}var At={tasks:"Tasks",today:"Today",must:"Must do",until:"until {time}",from:"from {time}",first:"First: {titles}",missed:"Missed",again:"Once more",you_propose:"you propose",board:"Notice board",take:"I'll do it",time_left:"{time} to do it",hours:"{n} h",minutes:"{n} min",give_back:"Give back",locked:"Not now",all_done:"All done!",add:"I did something else",what_did_you_do:"What did you do?",details:"Tell us more",example_request:"e.g. helped grandma",example_task:"e.g. maths, page 14",hand_in:"Hand in",done:"Done",close:"Close",more:"more",less:"less",read_aloud:"Read aloud: {title}",progress:"{done} of {total} done",waiting:"waiting for your parents",rejected:"not accepted",taken_back:"taken back",bonus:"Bonus",deduction:"Deduction",total:"Today's total",nothing_yet:"Nothing has happened yet",loading:"Loading …",choose_child:"Choose a child in the settings of this card.",child_gone:"This child is no longer available.",not_allowed:"You can't see this. Link your user to a child, or have it added as a parent in the options of Kinderarbeit.",no_voice:"Reading aloud needs a voice (text-to-speech) in Home Assistant.",voice_failed:"Reading aloud doesn't work right now.",card_child:"Child",card_child_help:"Not needed on a child's own device: they see themselves.",card_mute:"No sounds"},Tt={tasks:"Aufgaben",today:"Heute",must:"Muss",until:"bis {time}",from:"ab {time}",first:"Erst: {titles}",missed:"Verpasst",again:"Nochmal",you_propose:"du schlägst vor",board:"Schwarzes Brett",take:"Mach ich",time_left:"{time} Zeit",hours:"{n} Std.",minutes:"{n} Min.",give_back:"Zurückgeben",locked:"Geht gerade nicht",all_done:"Feierabend!",add:"Ich hab noch was gemacht",what_did_you_do:"Was hast du gemacht?",details:"Erzähl mal",example_request:"z. B. Oma geholfen",example_task:"z. B. Mathe Seite 14",hand_in:"Einreichen",done:"Fertig",close:"Schließen",more:"mehr",less:"weniger",read_aloud:"Vorlesen: {title}",progress:"{done} von {total} geschafft",waiting:"wartet auf deine Eltern",rejected:"nicht angenommen",taken_back:"zurückgenommen",bonus:"Bonus",deduction:"Abzug",total:"Tagessumme",nothing_yet:"Noch nichts passiert",loading:"Lädt …",choose_child:"Wähle in den Einstellungen der Karte ein Kind aus.",child_gone:"Dieses Kind ist nicht mehr verfügbar.",not_allowed:"Das kannst du nicht sehen. Verknüpfe deinen Benutzer mit einem Kind oder trage ihn in den Optionen von Kinderarbeit als Elternteil ein.",no_voice:"Zum Vorlesen braucht Home Assistant eine Sprachausgabe (TTS).",voice_failed:"Vorlesen klappt gerade nicht.",card_child:"Kind",card_child_help:"Auf dem Gerät des Kindes nicht nötig: Es sieht sich selbst.",card_mute:"Keine Töne"};function ee(n){let t=n.startsWith("de")?Tt:At;return(e,i={})=>t[e].replace(/{(\w+)}/g,(s,o)=>String(i[o]))}var ie=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,et=["#f7c325","#e8443a","#f7f1e3","#2f6fd6","#2f8f5b"];function ve(n){if(ie())return;let t=n.getBoundingClientRect(),e=document.createElement("canvas");e.width=innerWidth,e.height=innerHeight,e.style.cssText="position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999",e.popover="manual",document.body.append(e),e.showPopover?.();let i=e.getContext("2d"),s=Array.from({length:70},(p,m)=>({x:t.x+t.width/2,y:t.y+t.height/2,dx:(Math.random()-.5)*13,dy:-Math.random()*14-3,turn:Math.random()*6,color:et[m%et.length]})),o=1400,r,l=0,a=p=>{r??=l=p;let m=p-r;if(m>=o)return e.remove();let d=Math.min((p-l)/16.7,3);l=p,i.clearRect(0,0,e.width,e.height),i.globalAlpha=Math.min(1,(o-m)/400);for(let u of s)u.dy+=.5*d,u.x+=u.dx*d,u.y+=u.dy*d,u.turn+=.2*d,i.save(),i.translate(u.x,u.y),i.rotate(u.turn),i.fillStyle=u.color,i.fillRect(-5,-3,11,7),i.restore();requestAnimationFrame(a)};requestAnimationFrame(a)}var te=class{constructor(t){this._host=t;t.addController(this)}_elements(){return[...this._host.renderRoot?.querySelectorAll("[data-id]")??[]]}hostUpdate(){this._before=new Map(this._elements().map(t=>[t.dataset.id,t.getBoundingClientRect()]))}hostUpdated(){let t=this._before;if(!(!t?.size||ie()))for(let e of this._elements()){let i=t.get(e.dataset.id);if(!i){e.animate([{scale:.6,opacity:0},{scale:1,opacity:1}],{duration:320,easing:"cubic-bezier(.3,1.6,.5,1)"});continue}let s=e.getBoundingClientRect(),o=i.left-s.left,r=i.top-s.top;Math.abs(o)+Math.abs(r)<1||e.animate([{translate:`${o}px ${r}px`},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.3,1.4,.5,1)"})}}};var B,O;async function tt(){if(B??=new AudioContext,await Promise.race([B.resume(),new Promise(n=>setTimeout(n,500))]),B.state!=="running")throw new Error(`Audio ${B.state}`);return B}function it(n){tt().then(n,()=>{})}function xe(...n){it(t=>{n.forEach((e,i)=>{let s=t.createOscillator(),o=t.createGain(),r=t.currentTime+i*.09;s.type="triangle",s.frequency.value=e,o.gain.setValueAtTime(1e-4,r),o.gain.exponentialRampToValueAtTime(.25,r+.02),o.gain.exponentialRampToValueAtTime(1e-4,r+.3),s.connect(o).connect(t.destination),s.start(r),s.stop(r+.32)})})}var ye=()=>xe(659.25,880,1318.5),st=()=>xe(880,1174.7),nt=()=>xe(523.25,783.99);function ot(){navigator.vibrate?.(40),it(n=>{let t=n.createOscillator(),e=n.createGain(),i=n.currentTime;t.frequency.setValueAtTime(170,i),t.frequency.exponentialRampToValueAtTime(45,i+.14),e.gain.setValueAtTime(.7,i),e.gain.exponentialRampToValueAtTime(.001,i+.18),t.connect(e).connect(n.destination),t.start(i),t.stop(i+.2)})}async function rt(n,t,e){let i=await tt(),{path:s}=await n.callApi("POST","tts_get_url",{engine_id:t.engine_id,language:t.language??void 0,message:e}),o=await fetch(s);if(!o.ok)throw new Error(`TTS ${o.status}`);let r=await i.decodeAudioData(await o.arrayBuffer());$e(),O=i.createBufferSource(),O.buffer=r,O.connect(i.destination),O.start()}function $e(){O?.stop(),O=void 0}function se(n){let t=[];return n.deadline&&t.push(Date.parse(n.deadline)),n.claimed_at&&n.claim_timeout&&t.push(Date.parse(n.claimed_at)+n.claim_timeout*1e3),t.length?new Date(Math.min(...t)):void 0}function at(n,t){return(se(n)?.getTime()??1/0)-(se(t)?.getTime()??1/0)||0}var St=["#10645f","#24479f","#8a3b1f","#6a2f7d","#7a2741","#3d5a1e"],Ct=["#c8324a","#2f6fd6","#7a4fc0","#2f8f5b","#c9540a","#0f7f8c"],Et=950,Pt=5e3,lt=n=>new Promise(t=>setTimeout(t,n));function dt(n,t){let e=0;for(let i of n)e=e*31+i.codePointAt(0)>>>0;return t[e%t.length]}var ne=class extends y{constructor(){super();this._tab="tasks";this._busy=!1;this._speaking=!1;this._t=ee("en");new te(this)}static{this.styles=Ze}static{this.properties={hass:{attribute:!1},_config:{state:!0},_view:{state:!0},_problem:{state:!0},_tab:{state:!0},_selected:{state:!0},_stamped:{state:!0},_busy:{state:!0},_sheet:{state:!0},_speaking:{state:!0}}}static getStubConfig(e){let i=Xe(e);return i?{device_id:i}:{}}static getConfigForm(){let e=ee(navigator.language);return{schema:[{name:"device_id",selector:{device:{filter:[{integration:"kinderarbeit"}]}}},{name:"mute",selector:{boolean:{}}}],computeLabel:i=>e(i.name==="mute"?"card_mute":"card_child"),computeHelper:i=>i.name==="device_id"?e("card_child_help"):void 0}}setConfig(e){let i=this._config?.device_id;this._config=e,this._unsubscribe&&i!==e.device_id&&this._subscribe()}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),Je(),this.hass&&this._config&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.(),this._unsubscribe=void 0,$e()}_subscribe(){this._unsubscribe?.();let{connection:e}=this.hass,i=!0,s,o,r=async()=>{clearTimeout(s);try{let a=await e.subscribeMessage(p=>i&&this._receive(p),{type:"kinderarbeit/subscribe_child",...this._config.device_id&&{device_id:this._config.device_id}},{resubscribe:!1});i?o=a:a().catch(()=>{})}catch(a){if(!i)return;let{code:p,translation_key:m}=a;p==="unauthorized"?this._problem=this._t("not_allowed"):m==="child_required"?this._problem=this._t("choose_child"):m==="child_not_found"?this._problem=this._t("child_gone"):s=window.setTimeout(r,Pt)}},l=()=>{r()};e.addEventListener("ready",l),this._problem=void 0,this._unsubscribe=()=>{i=!1,clearTimeout(s),e.removeEventListener("ready",l),o?.().catch(()=>{})},r()}_receive(e){if(!e.child){this._view=this._nextView=void 0,this._problem=this._t("child_gone");return}this._problem=void 0,this._stamped?this._nextView=e:this._show(e)}_show(e){let i=this._view;this._view=e,!(i?.child.id!==e.child.id||e.balance<=i.balance)&&this.updateComplete.then(()=>{let s=this.renderRoot.querySelector(".pts");s&&(ie()||s.animate([{scale:1.3},{scale:1}],{duration:400,easing:"ease-out"}),ve(s),this._config?.mute||st())})}shouldUpdate(e){if(!e.has("hass"))return!0;let i=e.get("hass");return e.size>1||i?.language!==this.hass?.language||i?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=ee(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&this._config&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let i=this.renderRoot.querySelector("dialog");i&&!i.open&&i.showModal()}}async _call(e,i){try{return await this.hass.callService("kinderarbeit",e,i,void 0,!1),!0}catch(s){let o=be(s);return X(this,o),this._view?.child.view==="simple"&&this._say(o),!1}}async _once(e){if(!this._busy){this._busy=!0;try{await e()}finally{this._busy=!1}}}_finish(e){let i=this._view.child.view==="simple";if(e.points_mode==="proposal"||e.repeatable&&!i){this._sheet={task:e,points:Math.min(3,e.max_points??3)};return}this._once(()=>this._stamp(e))}async _stamp(e){this._stamped=e.id,this._config?.mute||ot();let i=lt(Et),[s]=await Promise.all([this._call("submit_task",{task_id:e.id,device_id:this._view.child.device_id}),lt(150)]);if(s){let r=this.renderRoot.querySelector(".go .seal");r&&ve(r),this._config?.mute||ye(),await i}this._stamped=void 0;let o=this._nextView;this._nextView=void 0,o&&this._show(o)}_take(e){this._once(async()=>{let i={task_id:e.id,device_id:this._view.child.device_id};await this._call("claim_task",i)&&(this._selected=e.id,this._config?.mute||nt())})}_giveBack(e){this._once(()=>this._call("release_task",{task_id:e.id,device_id:this._view.child.device_id}))}_select(e){this._selected=e.id,this._say(this._spoken(e))}_handIn(e){e.preventDefault();let{task:i,points:s}=this._sheet,o=new FormData(e.target),r=String(o.get("text")??"").trim();this._once(async()=>{let l=this._view.child.device_id;(i?await this._call("submit_task",{task_id:i.id,device_id:l,...r&&{text:r},...i.points_mode==="proposal"&&{points:s}}):await this._call("request_points",{device_id:l,text:r,points:s}))&&(this._config?.mute||ye(),this._closeSheet())})}_closeSheet(){this.renderRoot.querySelector("dialog")?.close()}_setPoints(e){let{task:i}=this._sheet,s=i?.max_points??9999;this._sheet={...this._sheet,points:Math.max(1,Math.min(s,Math.round(e)||1))}}async _say(e){let i=this._view?.speech;if(!i)return X(this,this._t("no_voice"));if(!this._speaking){this._speaking=!0;try{await rt(this.hass,i,e)}catch(s){console.warn("Kinderarbeit:",be(s)),X(this,this._t("voice_failed"))}finally{this._speaking=!1}}}_spoken(e){let i=e.lock_reason?this._why(e):e.description;return[e.title,i].filter(Boolean).join(". ")}_why(e){return e.lock_reason==="missed"?this._t("missed"):e.lock_reason==="dependencies"?this._t("first",{titles:e.waits_for.join(", ")}):this._t("from",{time:this._time(e.available_from)})}_time(e){let i=new Date(e),{language:s,config:o}=this.hass,r=(p,m=i)=>m.toLocaleString(s,{...p,timeZone:o.time_zone}),l={day:"numeric",month:"numeric"},a=r({hour:"numeric",minute:"2-digit"});return r(l)===r(l,new Date)?a:`${r(l)} ${a}`}_duration(e){return e>=3600?this._t("hours",{n:Math.round(e/360)/10}):this._t("minutes",{n:Math.round(e/60)})}render(){if(!this.hass)return h;let e=this._view;if(!e||this._problem)return c`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`;let{child:i}=e,s=i.view==="simple";return c`<ha-card
      class=${w({simple:s})}
      style=${_e({"--kid":i.color||dt(i.id,St)})}
    >
      <header>
        <span class="badge">
          ${i.picture?c`<img src=${i.picture} alt="" />`:[...i.name][0]?.toUpperCase()}
        </span>
        <div class="who">
          <h2>${i.name}</h2>
          ${this._progress(e.progress)}
        </div>
        <span
          class=${w({pts:!0,debt:e.balance<0})}
          aria-label="${e.balance} ${e.currency.name}"
          >${this._amount(e.balance)}</span
        >
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks","mdi:format-list-checks",s)}
        ${this._tabButton("today","mdi:receipt-text",s)}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="today"?this._today(e.today):s?this._simpleTasks(e):this._tasks(e)}
      </div>
      ${this._sheet?this._dialog(this._sheet,s):h}
    </ha-card>`}_amount(e){return c`<span class="amount"
      >${typeof e=="number"&&e<0?`−${-e}`:e}<ha-icon
        .icon=${this._view.currency.icon}
      ></ha-icon
    ></span>`}_progress(e){let i=e.length;if(!i)return h;let s=e.filter(o=>o==="done").length;return c`<div
      class="holes"
      role="img"
      aria-label=${this._t("progress",{done:s,total:i})}
    >
      ${i>12?c`<b>${s}/${i}</b>`:e.map(o=>c`<i class=${o}></i>`)}
    </div>`}_tabButton(e,i,s){return c`<button
      role="tab"
      aria-selected=${this._tab===e}
      aria-label=${this._t(e)}
      @click=${()=>{this._tab=e}}
    >
      <ha-icon .icon=${i}></ha-icon>${s?h:this._t(e)}
    </button>`}_icon(e){return e.image?c`<img src=${e.image} alt="" />`:c`<ha-icon .icon=${e.icon??"mdi:clipboard-check-outline"}></ha-icon>`}_seal(){return c`<span class="seal" aria-hidden="true"
      ><ha-icon icon="mdi:check-bold"></ha-icon>${this._t("done")}</span
    >`}_color(e){return _e({"--task":dt(e.icon??e.title,Ct)})}_split(e){let i=[...e.tasks].sort(at);return{open:i.filter(s=>!s.lock_reason),locked:i.filter(s=>s.lock_reason)}}_allDone(e){return c`<div class="none">
      <ha-icon .icon=${e.progress.includes("done")?"mdi:party-popper":"mdi:sofa"}></ha-icon>
      ${this._t("all_done")}
    </div>`}_tasks(e){let{open:i,locked:s}=this._split(e);return c`
      ${i.length?A(i,o=>o.id,o=>this._ticket(o)):this._allDone(e)}
      ${e.pool.length?c`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${A(e.pool,o=>o.id,o=>this._note(o))}</div>
          </section>`:h}
      ${s.length?c`<h3>${this._t("locked")}</h3>
            ${A(s,o=>o.id,o=>this._lockedTicket(o))}`:h}
      <button
        class="add"
        @click=${()=>{this._sheet={points:3}}}
      >
        <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
      </button>
    `}_ticket(e){let i=e.points_mode==="proposal",s=se(e),o=[s&&this._t("until",{time:this._time(s)}),i&&this._t("you_propose")].filter(Boolean);return c`<div data-id=${e.id}>
      <button
        class=${w({ticket:!0,go:this._stamped===e.id})}
        style=${this._color(e)}
        @click=${()=>this._finish(e)}
      >
        <span class="icon">${this._icon(e)}</span>
        <span class="text">
          <b>${e.title}</b>
          ${e.rejected?c`<small class="again"
                >${this._t("again")}${e.rejection_reason?`: ${e.rejection_reason}`:""}</small
              >`:e.description?c`<small class="how">${e.description}</small>`:h}
          ${e.mandatory||o.length?c`<small
                >${e.mandatory?c`<em>${this._t("must")}</em>`:h}
                ${o.join(" · ")}</small
              >`:h}
        </span>
        <span class="stub">
          ${i?this._amount("?"):e.points?this._amount(e.points):c`<ha-icon icon="mdi:check-bold"></ha-icon>`}
        </span>
        ${this._seal()}
      </button>
      ${e.from_pool?c`<button class="back" @click=${()=>this._giveBack(e)}>
            <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
          </button>`:h}
    </div>`}_lockedTicket(e){let i=e.lock_reason==="missed";return c`<div
      class=${w({ticket:!0,off:!0,missed:i})}
      data-id=${e.id}
    >
      <span class="icon">${this._icon(e)}</span>
      <span class="text">
        <b>${e.title}</b>
        <small
          ><ha-icon .icon=${this._lockIcon(e)}></ha-icon><span>${this._why(e)}</span></small
        >
      </span>
    </div>`}_lockIcon(e){return e.lock_reason==="missed"?"mdi:close-thick":e.lock_reason==="dependencies"?"mdi:lock":"mdi:clock-outline"}_note(e){return c`<div class="note" data-id=${e.id}>
      ${this._icon(e)}
      <b>${e.title}</b>
      <small
        >${[e.claim_timeout&&this._t("time_left",{time:this._duration(e.claim_timeout)}),e.deadline&&this._t("until",{time:this._time(e.deadline)})].filter(Boolean).join(" · ")}</small
      >
      <button ?disabled=${!!e.lock_reason} @click=${()=>this._take(e)}>
        ${e.lock_reason?this._why(e):c`${this._t("take")}${e.points?this._amount(e.points):h}`}
      </button>
    </div>`}_simpleTasks(e){let{open:i,locked:s}=this._split(e),o=i.find(r=>r.id===this._selected)??i[0];return c`
      ${o?this._bigTicket(o):this._allDone(e)}
      <div class="grid">
        ${A(i.filter(r=>r!==o),r=>r.id,r=>c`<button
              data-id=${r.id}
              style=${this._color(r)}
              aria-label=${r.title}
              @click=${()=>this._select(r)}
            >
              ${this._icon(r)}${r.points?this._amount(r.points):h}
            </button>`)}
        ${A(e.pool.filter(r=>!r.lock_reason),r=>r.id,r=>c`<button
              class="pin"
              data-id=${r.id}
              aria-label="${r.title}: ${this._t("take")}"
              @click=${()=>{this._say(this._spoken(r)),this._take(r)}}
            >
              ${this._icon(r)}${r.points?this._amount(r.points):h}
            </button>`)}
        ${A(s,r=>r.id,r=>c`<button
              class="off"
              data-id=${r.id}
              aria-label="${r.title}: ${this._why(r)}"
              @click=${()=>this._say(this._spoken(r))}
            >
              ${this._icon(r)}<ha-icon
                class="lock"
                .icon=${this._lockIcon(r)}
              ></ha-icon>
            </button>`)}
      </div>
    `}_bigTicket(e){return c`<div
      class=${w({big:!0,go:this._stamped===e.id})}
      style=${this._color(e)}
    >
      <button
        class=${w({picture:!0,speaking:this._speaking})}
        aria-label=${this._t("read_aloud",{title:e.title})}
        @click=${()=>this._say(this._spoken(e))}
      >
        ${this._icon(e)}
        <span class="say"><ha-icon icon="mdi:volume-high"></ha-icon></span>
      </button>
      ${e.from_pool?c`<button
            class="undo"
            aria-label=${this._t("give_back")}
            @click=${()=>this._giveBack(e)}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:h}
      <h3>${e.title}</h3>
      ${e.points&&e.points_mode==="fixed"?this._amount(e.points):h}
      <hr />
      <button class="press" aria-label=${this._t("done")} @click=${()=>this._finish(e)}>
        <ha-icon icon="mdi:stamper"></ha-icon>
      </button>
      ${this._seal()}
    </div>`}_today({total:e,entries:i}){return i.length?c`<div class="receipt">
      <h3>${this._t("today")}</h3>
      ${A(i,s=>s.id,s=>this._line(s))}
      <div class="sum"><span>${this._t("total")}</span>${this._amount(this._signed(e))}</div>
    </div>`:c`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
      </div>`}_signed(e){return e<0?`−${-e}`:e>0?`+${e}`:"0"}_line(e){let i=e.points<0?"deduction":"bonus",s={task:"mdi:check-bold",request:"mdi:hand-heart",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:close-thick",missed:"mdi:close-thick",reversal:"mdi:undo-variant",waiting:"mdi:timer-sand",rejected:"mdi:thumb-down"}[e.type],o={task:void 0,request:void 0,manual:e.title?this._t(i):void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),waiting:this._t("waiting"),rejected:this._t("rejected")}[e.type],r=e.type==="waiting"||!e.points;return c`<div
      class=${w({line:!0,quiet:e.type==="waiting",minus:e.points<0})}
    >
      <time>${this._time(e.at)}</time>
      <ha-icon .icon=${e.icon??s}></ha-icon>
      <span>
        ${e.title??this._t(i)}
        ${o||e.note?c`<small>${[o,e.note].filter(Boolean).join(": ")}</small>`:h}
      </span>
      <b
        >${e.points?r?`(${e.points})`:this._signed(e.points):c`<ha-icon
              .icon=${e.type==="task"?"mdi:check-bold":s}
            ></ha-icon>`}</b
      >
    </div>`}_dialog({task:e,points:i},s){let o=e?.title??this._t("what_did_you_do"),r=!e||e.points_mode==="proposal";return c`<dialog
      aria-label=${o}
      @close=${()=>{this._sheet=void 0}}
      @click=${l=>{l.target===l.currentTarget&&this._closeSheet()}}
    >
      <form @submit=${this._handIn}>
        <div class="top">
          <h3>${o}</h3>
          <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
            <ha-icon icon="mdi:close-thick"></ha-icon>
          </button>
        </div>
        ${s?h:c`<textarea
              name="text"
              rows="2"
              maxlength="500"
              ?required=${!e}
              aria-label=${this._t("details")}
              placeholder=${this._t(e?"example_task":"example_request")}
            ></textarea>`}
        ${r?c`<div class="steps">
              <button
                type="button"
                aria-label=${this._t("less")}
                @click=${()=>this._setPoints(i-1)}
              >
                <ha-icon icon="mdi:minus-thick"></ha-icon>
              </button>
              <label class="amount">
                <input
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max=${e?.max_points??h}
                  aria-label=${this._view.currency.name}
                  .value=${String(i)}
                  @change=${l=>this._setPoints(Number(l.target.value))}
                /><ha-icon .icon=${this._view.currency.icon}></ha-icon>
              </label>
              <button
                type="button"
                aria-label=${this._t("more")}
                @click=${()=>this._setPoints(i+1)}
              >
                <ha-icon icon="mdi:plus-thick"></ha-icon>
              </button>
            </div>`:h}
        <button class="press" ?disabled=${this._busy} aria-label=${this._t("hand_in")}>
          ${s?c`<ha-icon icon="mdi:stamper"></ha-icon>`:this._t("hand_in")}
        </button>
      </form>
    </dialog>`}};Qe({type:"kinderarbeit-child-card",name:"Kinderarbeit",description:navigator.language.startsWith("de")?"Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag.":"A child's punch card: tasks, notice board and the day.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},ne);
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

lit-html/directives/class-map.js:
lit-html/directives/style-map.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
