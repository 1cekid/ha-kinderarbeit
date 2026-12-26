var ne=globalThis,se=ne.ShadowRoot&&(ne.ShadyCSS===void 0||ne.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,we=Symbol(),Ke=new WeakMap,q=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==we)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(se&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=Ke.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Ke.set(e,i))}return i}toString(){return this.cssText}},Ie=s=>new q(typeof s=="string"?s:s+"",void 0,we),K=(s,...i)=>{let e=s.length===1?s[0]:i.reduce((t,n,o)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[o+1],s[0]);return new q(e,s,we)},Fe=(s,i)=>{if(se)s.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),n=ne.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,s.appendChild(t)}},ke=se?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return Ie(e)})(s):s;var{is:jt,defineProperty:Dt,getOwnPropertyDescriptor:Lt,getOwnPropertyNames:Ot,getOwnPropertySymbols:Ht,getPrototypeOf:Nt}=Object,oe=globalThis,We=oe.trustedTypes,Vt=We?We.emptyScript:"",Bt=oe.reactiveElementPolyfillSupport,I=(s,i)=>s,Ae={toAttribute(s,i){switch(i){case Boolean:s=s?Vt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let e=s;switch(i){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Ze=(s,i)=>!jt(s,i),Ge={attribute:!0,type:String,converter:Ae,reflect:!1,useDefault:!1,hasChanged:Ze};Symbol.metadata??=Symbol("metadata"),oe.litPropertyMetadata??=new WeakMap;var w=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=Ge){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(i,t,e);n!==void 0&&Dt(this.prototype,i,n)}}static getPropertyDescriptor(i,e,t){let{get:n,set:o}=Lt(this.prototype,i)??{get(){return this[e]},set(a){this[e]=a}};return{get:n,set(a){let l=n?.call(this);o?.call(this,a),this.requestUpdate(i,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Ge}static _$Ei(){if(this.hasOwnProperty(I("elementProperties")))return;let i=Nt(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(I("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(I("properties"))){let e=this.properties,t=[...Ot(e),...Ht(e)];for(let n of t)this.createProperty(n,e[n])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let n of t)e.unshift(ke(n))}else i!==void 0&&e.push(ke(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Fe(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,t);if(n!==void 0&&t.reflect===!0){let o=(t.converter?.toAttribute!==void 0?t.converter:Ae).toAttribute(e,t.type);this._$Em=i,o==null?this.removeAttribute(n):this.setAttribute(n,o),this._$Em=null}}_$AK(i,e){let t=this.constructor,n=t._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let o=t.getPropertyOptions(n),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:Ae;this._$Em=n;let l=a.fromAttribute(e,o.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(i,e,t,n=!1,o){if(i!==void 0){let a=this.constructor;if(n===!1&&(o=this[i]),t??=a.getPropertyOptions(i),!((t.hasChanged??Ze)(o,e)||t.useDefault&&t.reflect&&o===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:n,wrapped:o},a){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??e??this[i]),o!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,o]of this._$Ep)this[n]=o;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,o]of t){let{wrapped:a}=o,l=this[n];a!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,o,l)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[I("elementProperties")]=new Map,w[I("finalized")]=new Map,Bt?.({ReactiveElement:w}),(oe.reactiveElementVersions??=[]).push("2.1.2");var Se=globalThis,Ye=s=>s,ae=Se.trustedTypes,Je=ae?ae.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ce="$lit$",k=`lit$${Math.random().toFixed(9).slice(2)}$`,Ee="?"+k,Ut=`<${Ee}>`,P=document,W=()=>P.createComment(""),G=s=>s===null||typeof s!="object"&&typeof s!="function",Pe=Array.isArray,nt=s=>Pe(s)||typeof s?.[Symbol.iterator]=="function",Te=`[ 	
\f\r]`,F=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Qe=/-->/g,Xe=/>/g,C=RegExp(`>|${Te}(?:([^\\s"'>=/]+)(${Te}*=${Te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),et=/'/g,tt=/"/g,st=/^(?:script|style|textarea|title)$/i,ze=s=>(i,...e)=>({_$litType$:s,strings:i,values:e}),d=ze(1),hi=ze(2),pi=ze(3),_=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),it=new WeakMap,E=P.createTreeWalker(P,129);function ot(s,i){if(!Pe(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Je!==void 0?Je.createHTML(i):i}var at=(s,i)=>{let e=s.length-1,t=[],n,o=i===2?"<svg>":i===3?"<math>":"",a=F;for(let l=0;l<e;l++){let r=s[l],h,u,c=-1,m=0;for(;m<r.length&&(a.lastIndex=m,u=a.exec(r),u!==null);)m=a.lastIndex,a===F?u[1]==="!--"?a=Qe:u[1]!==void 0?a=Xe:u[2]!==void 0?(st.test(u[2])&&(n=RegExp("</"+u[2],"g")),a=C):u[3]!==void 0&&(a=C):a===C?u[0]===">"?(a=n??F,c=-1):u[1]===void 0?c=-2:(c=a.lastIndex-u[2].length,h=u[1],a=u[3]===void 0?C:u[3]==='"'?tt:et):a===tt||a===et?a=C:a===Qe||a===Xe?a=F:(a=C,n=void 0);let f=a===C&&s[l+1].startsWith("/>")?" ":"";o+=a===F?r+Ut:c>=0?(t.push(h),r.slice(0,c)+Ce+r.slice(c)+k+f):r+k+(c===-2?l:f)}return[ot(s,o+(s[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},Z=class s{constructor({strings:i,_$litType$:e},t){let n;this.parts=[];let o=0,a=0,l=i.length-1,r=this.parts,[h,u]=at(i,e);if(this.el=s.createElement(h,t),E.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(n=E.nextNode())!==null&&r.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let c of n.getAttributeNames())if(c.endsWith(Ce)){let m=u[a++],f=n.getAttribute(c).split(k),g=/([.?@])?(.*)/.exec(m);r.push({type:1,index:o,name:g[2],strings:f,ctor:g[1]==="."?le:g[1]==="?"?de:g[1]==="@"?ce:R}),n.removeAttribute(c)}else c.startsWith(k)&&(r.push({type:6,index:o}),n.removeAttribute(c));if(st.test(n.tagName)){let c=n.textContent.split(k),m=c.length-1;if(m>0){n.textContent=ae?ae.emptyScript:"";for(let f=0;f<m;f++)n.append(c[f],W()),E.nextNode(),r.push({type:2,index:++o});n.append(c[m],W())}}}else if(n.nodeType===8)if(n.data===Ee)r.push({type:2,index:o});else{let c=-1;for(;(c=n.data.indexOf(k,c+1))!==-1;)r.push({type:7,index:o}),c+=k.length-1}o++}}static createElement(i,e){let t=P.createElement("template");return t.innerHTML=i,t}};function z(s,i,e=s,t){if(i===_)return i;let n=t!==void 0?e._$Co?.[t]:e._$Cl,o=G(i)?void 0:i._$litDirective$;return n?.constructor!==o&&(n?._$AO?.(!1),o===void 0?n=void 0:(n=new o(s),n._$AT(s,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(i=z(s,n._$AS(s,i.values),n,t)),i}var re=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,n=(i?.creationScope??P).importNode(e,!0);E.currentNode=n;let o=E.nextNode(),a=0,l=0,r=t[0];for(;r!==void 0;){if(a===r.index){let h;r.type===2?h=new D(o,o.nextSibling,this,i):r.type===1?h=new r.ctor(o,r.name,r.strings,this,i):r.type===6&&(h=new he(o,this,i)),this._$AV.push(h),r=t[++l]}a!==r?.index&&(o=E.nextNode(),a++)}return E.currentNode=P,n}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},D=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=z(this,i,e),G(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==_&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):nt(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&G(this._$AH)?this._$AA.nextSibling.data=i:this.T(P.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,n=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=Z.createElement(ot(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let o=new re(n,this),a=o.u(this.options);o.p(e),this.T(a),this._$AH=o}}_$AC(i){let e=it.get(i.strings);return e===void 0&&it.set(i.strings,e=new Z(i)),e}k(i){Pe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let o of i)n===e.length?e.push(t=new s(this.O(W()),this.O(W()),this,this.options)):t=e[n],t._$AI(o),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=Ye(i).nextSibling;Ye(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},R=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,n,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=n,this.options=o,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,n){let o=this.strings,a=!1;if(o===void 0)i=z(this,i,e,0),a=!G(i)||i!==this._$AH&&i!==_,a&&(this._$AH=i);else{let l=i,r,h;for(i=o[0],r=0;r<o.length-1;r++)h=z(this,l[t+r],e,r),h===_&&(h=this._$AH[r]),a||=!G(h)||h!==this._$AH[r],h===p?i=p:i!==p&&(i+=(h??"")+o[r+1]),this._$AH[r]=h}a&&!n&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},le=class extends R{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},de=class extends R{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},ce=class extends R{constructor(i,e,t,n,o){super(i,e,t,n,o),this.type=5}_$AI(i,e=this){if((i=z(this,i,e,0)??p)===_)return;let t=this._$AH,n=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,o=i!==p&&(t===p||n);n&&this.element.removeEventListener(this.name,this,t),o&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},he=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){z(this,i)}},rt={M:Ce,P:k,A:Ee,C:1,L:at,R:re,D:nt,V:z,I:D,H:R,N:de,U:ce,B:le,F:he},qt=Se.litHtmlPolyfillSupport;qt?.(Z,D),(Se.litHtmlVersions??=[]).push("3.3.3");var lt=(s,i,e)=>{let t=e?.renderBefore??i,n=t._$litPart$;if(n===void 0){let o=e?.renderBefore??null;t._$litPart$=n=new D(i.insertBefore(W(),o),o,void 0,e??{})}return n._$AI(s),n};var Re=globalThis,y=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=lt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};y._$litElement$=!0,y.finalized=!0,Re.litElementHydrateSupport?.({LitElement:y});var Kt=Re.litElementPolyfillSupport;Kt?.({LitElement:y});(Re.litElementVersions??=[]).push("4.2.2");var L={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},O=s=>(...i)=>({_$litDirective$:s,values:i}),T=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,e,t){this._$Ct=i,this._$AM=e,this._$Ci=t}_$AS(i,e){return this.update(i,e)}update(i,e){return this.render(...e)}};var b=O(class extends T{constructor(s){if(super(s),s.type!==L.ATTRIBUTE||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(i=>s[i]).join(" ")+" "}update(s,[i]){if(this.st===void 0){this.st=new Set,s.strings!==void 0&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in i)i[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(i)}let e=s.element.classList;for(let t of this.st)t in i||(e.remove(t),this.st.delete(t));for(let t in i){let n=!!i[t];n===this.st.has(t)||this.nt?.has(t)||(n?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return _}});var{I:It}=rt,dt=s=>s;var ct=()=>document.createComment(""),H=(s,i,e)=>{let t=s._$AA.parentNode,n=i===void 0?s._$AB:i._$AA;if(e===void 0){let o=t.insertBefore(ct(),n),a=t.insertBefore(ct(),n);e=new It(o,a,s,s.options)}else{let o=e._$AB.nextSibling,a=e._$AM,l=a!==s;if(l){let r;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(r=s._$AU)!==a._$AU&&e._$AP(r)}if(o!==n||l){let r=e._$AA;for(;r!==o;){let h=dt(r).nextSibling;dt(t).insertBefore(r,n),r=h}}}return e},S=(s,i,e=s)=>(s._$AI(i,e),s),Ft={},ht=(s,i=Ft)=>s._$AH=i,pt=s=>s._$AH,pe=s=>{s._$AR(),s._$AA.remove()};var ut=(s,i,e)=>{let t=new Map;for(let n=i;n<=e;n++)t.set(s[n],n);return t},v=O(class extends T{constructor(s){if(super(s),s.type!==L.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,i,e){let t;e===void 0?e=i:i!==void 0&&(t=i);let n=[],o=[],a=0;for(let l of s)n[a]=t?t(l,a):a,o[a]=e(l,a),a++;return{values:o,keys:n}}render(s,i,e){return this.dt(s,i,e).values}update(s,[i,e,t]){let n=pt(s),{values:o,keys:a}=this.dt(i,e,t);if(!Array.isArray(n))return this.ut=a,o;let l=this.ut??=[],r=[],h,u,c=0,m=n.length-1,f=0,g=o.length-1;for(;c<=m&&f<=g;)if(n[c]===null)c++;else if(n[m]===null)m--;else if(l[c]===a[f])r[f]=S(n[c],o[f]),c++,f++;else if(l[m]===a[g])r[g]=S(n[m],o[g]),m--,g--;else if(l[c]===a[g])r[g]=S(n[c],o[g]),H(s,r[g+1],n[c]),c++,g--;else if(l[m]===a[f])r[f]=S(n[m],o[f]),H(s,n[c],n[m]),m--,f++;else if(h===void 0&&(h=ut(a,f,g),u=ut(l,c,m)),h.has(l[c]))if(h.has(l[m])){let $=u.get(a[f]),$e=$!==void 0?n[$]:null;if($e===null){let qe=H(s,n[c]);S(qe,o[f]),r[f]=qe}else r[f]=S($e,o[f]),H(s,n[c],$e),n[$]=null;f++}else pe(n[m]),m--;else pe(n[c]),c++;for(;f<=g;){let $=H(s,r[g+1]);S($,o[f]),r[f++]=$}for(;c<=m;){let $=n[c++];$!==null&&pe($)}return this.ut=a,ht(s,r),_}});var mt="important",Wt=" !"+mt,N=O(class extends T{constructor(s){if(super(s),s.type!==L.ATTRIBUTE||s.name!=="style"||s.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(s){return Object.keys(s).reduce((i,e)=>{let t=s[e];return t==null?i:i+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${t};`},"")}update(s,[i]){let{style:e}=s.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(i)),this.render(i);for(let t of this.ft)i[t]==null&&(this.ft.delete(t),t.includes("-")?e.removeProperty(t):e[t]=null);for(let t in i){let n=i[t];if(n!=null){this.ft.add(t);let o=typeof n=="string"&&n.endsWith(Wt);t.includes("-")||o?e.setProperty(t,o?n.slice(0,-11):n,o?mt:""):e[t]=n}}return _}});var ft=K`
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
    width: 64px;
    height: 64px;
    font-size: 38px;
    right: 10px;
    bottom: 10px;
  }
  .say.speaking {
    animation: sway 0.5s infinite;
  }
  .ring {
    position: absolute;
    inset: -6px;
    border: 6px solid #fff6;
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
  .undo {
    top: 28px;
    left: 26px;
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
`;var V=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,ue=class{constructor(i){this._host=i;i.addController(this)}_elements(){return[...this._host.renderRoot?.querySelectorAll("[data-id]")??[]]}hostUpdate(){this._before=new Map(this._elements().map(i=>[i.dataset.id,i.getBoundingClientRect()]))}hostUpdated(){let i=this._before;if(!(!i?.size||V()))for(let e of this._elements()){let t=i.get(e.dataset.id);if(!t){e.animate([{scale:.6,opacity:0},{scale:1,opacity:1}],{duration:320,easing:"cubic-bezier(.3,1.6,.5,1)"});continue}let n=e.getBoundingClientRect(),o=t.left-n.left,a=t.top-n.top;Math.abs(o)+Math.abs(a)<1||e.animate([{translate:`${o}px ${a}px`},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.3,1.4,.5,1)"})}}};var Me=["#f7c325","#ff7b6e","#f7f1e3","#5b95f5","#4fbf80"],gt=["#f7c325","#ffe07a","#ffffff"],_t="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",Gt="M13.16,12.74L14,14H12.5C12.35,16.71 12,19.41 11.5,22.08L10.5,21.92C11,19.3 11.34,16.66 11.5,14H10L10.84,12.74C8.64,11.79 7,8.36 7,6A5,5 0 0,1 12,1A5,5 0 0,1 17,6C17,8.36 15.36,11.79 13.16,12.74Z",x=(s,i)=>s+Math.random()*(i-s),me=(s,i)=>s[i%s.length],fe=(s,i)=>Array.from({length:s},(e,t)=>i(t)),vt=(s,i)=>({x:s,y:i,dx:x(-7.5,7.5),dy:x(-19,-3),gravity:.5,life:95,turn:x(0,6),spin:.14});function bt(s,i,e,t,n){let o=new Path2D(t);return fe(e,a=>({...vt(s,i),shape:o,size:x(.8,1.8),color:me(n,a)}))}function Zt(){return[0,1,2,3].flatMap(s=>{let i=innerWidth*x(.15,.85),e=innerHeight*x(.12,.5);return fe(44,t=>{let n=t/44*2*Math.PI,o=x(3,7);return{x:i,y:e,dx:Math.cos(n)*o,dy:Math.sin(n)*o,gravity:.06,drag:.96,life:62,delay:s*13,shape:"spark",color:me(Me,s)}})})}function Yt(){let s=new Path2D(Gt);return fe(16,i=>({x:innerWidth*Math.random(),y:innerHeight+x(40,260),dx:x(-.6,.6),dy:x(-10,-6),life:190,shape:s,size:x(2.2,3.6),color:me(Me,i)}))}function Jt(s,i,e,t){switch(s){case"none":return[];case"stars":return bt(i,e,45,_t,gt);case"currency":return bt(i,e,30,t??_t,gt.slice(0,1));case"fireworks":return Zt();case"balloons":return Yt();default:return fe(90,n=>({...vt(i,e),color:me(Me,n)}))}}function Qt(s,i){let{shape:e,size:t=1}=i;s.save(),s.translate(i.x,i.y),s.rotate(i.turn??0),s.globalAlpha=Math.min(1,i.life/25),s.fillStyle=i.color,e==="spark"?(s.beginPath(),s.arc(0,0,3.4,0,2*Math.PI),s.fill()):e?(s.scale(t,t),s.translate(-12,-12),s.fill(e)):s.fillRect(-6,-3.5,12,7),s.restore()}function xt(s,i,e){if(V())return;let t=i.getBoundingClientRect(),n=Jt(s,t.x+t.width/2,t.y+t.height/2,e);if(!n.length)return;let o=document.createElement("canvas");o.width=innerWidth,o.height=innerHeight,o.style.cssText="position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999",o.popover="manual",document.body.append(o),o.showPopover?.();let a=o.getContext("2d"),l,r=h=>{let u=Math.min((h-(l??h))/16.7,3);l=h,a.clearRect(0,0,o.width,o.height);for(let c of n){if(c.delay&&c.delay>0){c.delay-=u;continue}let m=(c.drag??1)**u;c.life-=u,c.dx*=m,c.dy=c.dy*m+(c.gravity??0)*u,c.x+=c.dx*u,c.y+=c.dy*u,c.turn=(c.turn??0)+(c.spin??0)*u,c.life>0&&Qt(a,c)}n=n.filter(c=>c.life>0),n.length?requestAnimationFrame(r):o.remove()};requestAnimationFrame(r)}var Xt=[["Grandstander","800","grandstander-latin-800-normal"],["Rubik","500","rubik-latin-500-normal"],["Rubik","700","rubik-latin-700-normal"]],yt=!1;function $t(){if(!yt){yt=!0;for(let[s,i,e]of Xt){let t=new URL(`fonts/${e}.woff2`,import.meta.url).href;document.fonts.add(new FontFace(`Kinderarbeit ${s}`,`url("${t}")`,{weight:i,display:"swap"}))}}}var ei=["#10645f","#24479f","#8a3b1f","#6a2f7d","#7a2741","#3d5a1e"];function je(s,i){let e=0;for(let t of s)e=e*31+t.codePointAt(0)>>>0;return i[e%i.length]}function Y(s){return s.color||je(s.id,ei)}function ge(s){return[...s][0]?.toUpperCase()}function B({language:s,config:i},e,t){return new Date(e).toLocaleString(s,{...t,timeZone:i.time_zone})}function J(s,i,e){let t={day:"numeric",month:"numeric",year:"numeric"};return B(s,i,t)===B(s,e,t)}function De(s,i){return B(s,i,{hour:"numeric",minute:"2-digit"})}function Q(s,i){let e=De(s,i);return J(s,i,new Date)?e:`${B(s,i,{day:"numeric",month:"numeric"})} ${e}`}function X(s){return s<0?`−${-s}`:String(s)}function U(s){return s>0?`+${s}`:X(s)}function Le(s,i){customElements.get(s.type)||(customElements.define(s.type,i),(window.customCards??=[]).push(s))}function wt(s){return Object.values(s.devices??{}).find(i=>i?.identifiers.some(([e,t])=>e==="kinderarbeit"&&t!==i.primary_config_entry))?.id}function ee(s){return s&&typeof s=="object"&&"message"in s?String(s.message):String(s)}function A(s,i){s.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:i},bubbles:!0,composed:!0}))}function kt(s){return s.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("path")?.getAttribute("d")??void 0}var ti={tasks:"Tasks",today:"Today",must:"Must do",until:"until {time}",from:"from {time}",first:"First: {titles}",missed:"Missed",again:"Once more",you_propose:"you propose",board:"Notice board",take:"I'll do it",time_left:"{time} to do it",hours:"{n} h",minutes:"{n} min",give_back:"Give back",locked:"Not now",all_done:"All done!",add:"I did something else",what_did_you_do:"What did you do?",details:"Tell us more",example_request:"e.g. helped grandma",example_task:"e.g. maths, page 14",hand_in:"Hand in",done:"Done",close:"Close",more:"more",less:"less",read_aloud:"Read aloud: {title}",progress:"{done} of {total} done",waiting:"waiting for your parents",rejected:"not accepted",taken_back:"taken back",bonus:"Bonus",deduction:"Deduction",total:"Today's total",nothing_yet:"Nothing has happened yet",loading:"Loading …",choose_child:"Choose a child in the settings of this card.",child_gone:"This child is no longer available.",not_allowed:"You can't see this. Link your user to a child, or have it added as a parent in the options of Kinderarbeit.",no_voice:"Reading aloud needs a voice (text-to-speech) in Home Assistant.",voice_failed:"Reading aloud doesn't work right now.",card_child:"Child",card_child_help:"Not needed on a child's own device: they see themselves.",card_mute:"No sounds",parents:"Parents",nothing_to_do:"Nothing waits for you",approve:"Approve",approve_all:"Approve all {n}",reject:"Reject",points_missing:"Please set the points first.",by_deadline:"handed in automatically",suggested:"suggests {n}",original_points:"instead of {n}",children:"Children",no_children:"There are no children yet. Create them with the action “Save child”.",counts:"{done} of {total} done",no_tasks:"Nothing to do today",points:"Points",new_task:"Task",log:"Activity",show_more:"Show more",yesterday:"Yesterday",give:"Give",take_away:"Take away",reason:"Reason (optional)",example_reason:"e.g. set the table without being asked",book:"Book",points_for:"{points} for {name}",task_for:"New task",whom:"For whom?",from_template:"From a template",own_task:"Or a new one",title:"What is to be done?",must_be_done:"Has to be done",by_time:"Until (optional)",create:"Create",created:"Created: {titles}",exists:"{title} already exists today.",too_late:"It's too late for {title} today.",reject_title:"Not yet: {title}",give_back_to_child:"Give back to child",back_to_child:"Do it again",no_second_try:"Reject for good",reject_final_title:"Reject: {title}",deadline_needed:"New deadline (the old one has passed)",kind_mandatory:"Must",kind_pool:"Board",kind_extra:"Extra",by:"by {name}",automation:"Automation",time:"Automatic",someone:"Unknown user",rework:"Change it",rework_why:"What should be different? (optional)",say_more:"Please tell us more",too_many:"That's too many points",goes_without_saying:"That goes without saying",not_agreed:"That wasn't agreed",not_done:"Not done",too_long:"Took too long",final_hint:"There is no second try. The task counts as missed.",reject_why:"What is missing? (optional)",again_until:"New deadline (optional)",revoke:"Take back approval",not_good:"Not quite done yet",do_again:"Please do it again",tick_off:"Tick off as done",delete:"Delete",assign:"Give to",reopen:"Open again",waits_automation:"handed in, waiting for an automation",deleted:"Deleted: {title}",icon:"Picture"},ii={tasks:"Aufgaben",today:"Heute",must:"Muss",until:"bis {time}",from:"ab {time}",first:"Erst: {titles}",missed:"Verpasst",again:"Nochmal",you_propose:"du schlägst vor",board:"Schwarzes Brett",take:"Mach ich",time_left:"{time} Zeit",hours:"{n} Std.",minutes:"{n} Min.",give_back:"Zurückgeben",locked:"Geht gerade nicht",all_done:"Feierabend!",add:"Ich hab noch was gemacht",what_did_you_do:"Was hast du gemacht?",details:"Erzähl mal",example_request:"z. B. Oma geholfen",example_task:"z. B. Mathe Seite 14",hand_in:"Einreichen",done:"Fertig",close:"Schließen",more:"mehr",less:"weniger",read_aloud:"Vorlesen: {title}",progress:"{done} von {total} geschafft",waiting:"wartet auf deine Eltern",rejected:"nicht angenommen",taken_back:"zurückgenommen",bonus:"Bonus",deduction:"Abzug",total:"Tagessumme",nothing_yet:"Noch nichts passiert",loading:"Lädt …",choose_child:"Wähle in den Einstellungen der Karte ein Kind aus.",child_gone:"Dieses Kind ist nicht mehr verfügbar.",not_allowed:"Das kannst du nicht sehen. Verknüpfe deinen Benutzer mit einem Kind oder trage ihn in den Optionen von Kinderarbeit als Elternteil ein.",no_voice:"Zum Vorlesen braucht Home Assistant eine Sprachausgabe (TTS).",voice_failed:"Vorlesen klappt gerade nicht.",card_child:"Kind",card_child_help:"Auf dem Gerät des Kindes nicht nötig: Es sieht sich selbst.",card_mute:"Keine Töne",parents:"Eltern",nothing_to_do:"Nichts wartet auf dich",approve:"Genehmigen",approve_all:"Alle {n} genehmigen",reject:"Ablehnen",points_missing:"Bitte erst die Punkte festlegen.",by_deadline:"automatisch eingereicht",suggested:"schlägt {n} vor",original_points:"statt {n}",children:"Kinder",no_children:"Es gibt noch keine Kinder. Lege sie mit der Aktion „Kind speichern“ an.",counts:"{done} von {total} geschafft",no_tasks:"Heute nichts zu tun",points:"Punkte",new_task:"Aufgabe",log:"Aktivität",show_more:"Mehr anzeigen",yesterday:"Gestern",give:"Geben",take_away:"Abziehen",reason:"Grund (optional)",example_reason:"z. B. ungefragt den Tisch gedeckt",book:"Buchen",points_for:"{points} für {name}",task_for:"Neue Aufgabe",whom:"Für wen?",from_template:"Aus einer Vorlage",own_task:"Oder eine neue",title:"Was ist zu tun?",must_be_done:"Muss erledigt werden",by_time:"Bis (optional)",create:"Anlegen",created:"Angelegt: {titles}",exists:"{title} gibt es heute schon.",too_late:"Für {title} ist es heute zu spät.",reject_title:"Noch nicht: {title}",give_back_to_child:"Zurück ans Kind",back_to_child:"Nochmal machen",no_second_try:"Endgültig ablehnen",reject_final_title:"Ablehnen: {title}",deadline_needed:"Neue Frist (die alte ist vorbei)",kind_mandatory:"Pflicht",kind_pool:"Brett",kind_extra:"Extra",by:"von {name}",automation:"Automation",time:"Automatisch",someone:"Unbekannter Benutzer",rework:"Nachbessern",rework_why:"Was soll anders sein? (optional)",say_more:"Erzähl mal genauer",too_many:"Das sind zu viele Punkte",goes_without_saying:"Das gehört einfach dazu",not_agreed:"Das war so nicht abgemacht",not_done:"Wurde nicht gemacht",too_long:"Hat zu lange gedauert",final_hint:"Es gibt keinen zweiten Versuch. Die Aufgabe gilt dann als verpasst.",reject_why:"Was fehlt noch? (optional)",again_until:"Neue Frist (optional)",revoke:"Genehmigung zurücknehmen",not_good:"Noch nicht ganz fertig",do_again:"Bitte nochmal machen",tick_off:"Als erledigt abhaken",delete:"Löschen",assign:"Geben an",reopen:"Nochmal öffnen",waits_automation:"eingereicht, wartet auf eine Automation",deleted:"Gelöscht: {title}",icon:"Bild"};function M(s){let i=s.startsWith("de")?ii:ti;return(e,t={})=>i[e].replace(/{(\w+)}/g,(n,o)=>String(t[o]))}var te,Oe;async function At(){if(te??=new AudioContext,await Promise.race([te.resume(),new Promise(s=>setTimeout(s,500))]),te.state!=="running")throw new Error(`Audio ${te.state}`);return te}var He=class{constructor(i){this._audio=i;this._now=i.currentTime,this._out=new DynamicsCompressorNode(i),this._out.connect(i.destination),this._noise=i.createBuffer(1,i.sampleRate*2,i.sampleRate);let e=this._noise.getChannelData(0);for(let t=0;t<e.length;t++)e[t]=Math.random()*2-1}_envelope(i,e,t,n){let o=this._audio.createGain();return o.gain.setValueAtTime(1e-4,i),o.gain.exponentialRampToValueAtTime(e,i+t),o.gain.exponentialRampToValueAtTime(1e-4,i+t+n),o.connect(this._out),o}tone(i,e,t,{type:n="triangle",volume:o=.3,attack:a=.01,to:l}={}){let r=this._now+e,h=this._audio.createOscillator();h.type=n,h.frequency.setValueAtTime(i,r),l&&h.frequency.exponentialRampToValueAtTime(l,r+t),h.connect(this._envelope(r,o,a,t)),h.start(r),h.stop(r+a+t+.05)}noise(i,e,{frequency:t,q:n=.8,volume:o=.5,filter:a="bandpass",to:l}){let r=this._now+i,h=new AudioBufferSourceNode(this._audio,{buffer:this._noise}),u=this._audio.createBiquadFilter();u.type=a,u.Q.value=n,u.frequency.setValueAtTime(t,r),l&&u.frequency.exponentialRampToValueAtTime(l,r+e),h.connect(u).connect(this._envelope(r,o,.002,e)),h.start(r,Math.random()),h.stop(r+e+.05)}bell(i,e,t=.7,n=.2){[1,2.76,5.4].forEach((o,a)=>this.tone(i*o,e,t/(a+1),{type:"sine",volume:n/(a*2+1)}))}brass(i,e,t){for(let n of i)this.tone(n,e,t,{type:"sawtooth",volume:.09,attack:.025}),this.tone(n*1.004,e,t,{type:"square",volume:.04,attack:.025})}claps(i,e){for(let t=0;t<i;t++){let n=Math.random()**.8*e;this.noise(n,.03+Math.random()*.03,{frequency:900+Math.random()*1300,q:1.4,volume:.5*(1-n/(e*1.2))})}}},_e={cannon:{done:s=>{s.noise(0,.16,{frequency:900,to:200,volume:1.4,q:.5}),s.tone(260,0,.14,{type:"sine",volume:.9,to:60,attack:.002});for(let i=0;i<14;i++)s.bell(1300+Math.random()*2200,.12+i*.055+Math.random()*.03,.35,.09)},small:s=>{s.noise(0,.07,{frequency:1400,to:500,volume:.8}),[1568,2093,2637].forEach((i,e)=>s.bell(i,.06+e*.06,.3,.1))}},fanfare:{done:s=>{for(let i of[0,.15,.3])s.brass([392,523],i,.12);s.brass([523,659,784],.45,.75),s.noise(.45,.6,{frequency:7e3,filter:"highpass",volume:.12})},small:s=>{s.brass([392,523],0,.1),s.brass([523,659],.13,.3)}},level_up:{done:s=>[523,659,784,1047,784,1047,1319].forEach((i,e)=>s.tone(i,e*.075,e===6?.4:.09,{type:"square",volume:.22,attack:.004})),small:s=>[988,1319].forEach((i,e)=>s.tone(i,e*.08,e?.3:.08,{type:"square",volume:.2,attack:.004}))},cash_register:{done:s=>{s.noise(0,.05,{frequency:2500,volume:.8}),s.noise(.09,.05,{frequency:3200,volume:.7}),s.bell(1568,.17,1.1,.28),s.bell(2093,.2,1.1,.24)},small:s=>s.bell(2093,0,.6,.24)},applause:{done:s=>{s.claps(110,1.5);for(let i of[0,.12])s.tone(700,i,.35,{type:"sine",volume:.05,to:1500})},small:s=>s.claps(18,.4)},magic:{done:s=>[0,2,4,7,9,12,14,16,19,21,24].forEach((i,e)=>s.bell(784*2**(i/12),e*.05,.7,.13)),small:s=>[12,16,19,24].forEach((i,e)=>s.bell(784*2**(i/12),e*.05,.5,.12))},chime:{done:s=>[659,880,1318].forEach((i,e)=>s.tone(i,e*.09,.3)),small:s=>[880,1175].forEach((i,e)=>s.tone(i,e*.09,.3))},none:{done:()=>{},small:()=>{}}};function Ne(s){At().then(i=>s(new He(i)),()=>{})}function Ve(s){Ne((_e[s]??_e.cannon).done)}function Be(s){Ne((_e[s]??_e.cannon).small)}function Tt(){navigator.vibrate?.(40),Ne(s=>{s.tone(170,0,.16,{type:"sine",volume:.9,to:45,attack:.002}),s.noise(0,.06,{frequency:500,volume:.6})})}async function St(s,i,e,t){let n=await At(),{path:o}=await s.callApi("POST","tts_get_url",{engine_id:i.engine_id,language:i.language??void 0,message:e}),a=await fetch(o);if(!a.ok)throw new Error(`TTS ${a.status}`);let l=await n.decodeAudioData(await a.arrayBuffer());if(!t())return;ie();let r=Oe=n.createBufferSource();r.buffer=l,r.connect(n.destination),await new Promise(h=>{r.onended=()=>h(),r.start()})}function ie(){Oe?.stop(),Oe=void 0}function be({connection:s},i,e,t){let n=!0,o,a,l=async()=>{clearTimeout(o);try{let h=await s.subscribeMessage(u=>n&&e(u),i,{resubscribe:!1});n?a=h:h().catch(()=>{})}catch(h){if(!n)return;let{code:u,translation_key:c}=h;u==="unauthorized"?t("not_allowed"):c==="child_required"?t("choose_child"):c==="child_not_found"?t("child_gone"):o=window.setTimeout(l,5e3)}},r=()=>{l()};return s.addEventListener("ready",r),l(),()=>{n=!1,clearTimeout(o),s.removeEventListener("ready",r),a?.().catch(()=>{})}}function ve(s){let i=[];return s.deadline&&i.push(Date.parse(s.deadline)),s.claimed_at&&s.claim_timeout&&i.push(Date.parse(s.claimed_at)+s.claim_timeout*1e3),i.length?new Date(Math.min(...i)):void 0}function Ct(s,i){return(ve(s)?.getTime()??1/0)-(ve(i)?.getTime()??1/0)||0}var ni=["#c8324a","#2f6fd6","#7a4fc0","#2f8f5b","#c9540a","#0f7f8c"],si=950,Et=s=>new Promise(i=>setTimeout(i,s)),xe=class extends y{constructor(){super();this._tab="tasks";this._busy=!1;this._t=M("en");new ue(this)}static{this.styles=ft}static{this.properties={hass:{attribute:!1},_config:{state:!0},_view:{state:!0},_problem:{state:!0},_tab:{state:!0},_selected:{state:!0},_stamped:{state:!0},_busy:{state:!0},_sheet:{state:!0},_speech:{state:!0}}}static getStubConfig(e){let t=wt(e);return t?{device_id:t}:{}}static getConfigForm(){let e=M(navigator.language);return{schema:[{name:"device_id",selector:{device:{filter:[{integration:"kinderarbeit"}]}}},{name:"mute",selector:{boolean:{}}}],computeLabel:t=>e(t.name==="mute"?"card_mute":"card_child"),computeHelper:t=>t.name==="device_id"?e("card_child_help"):void 0}}setConfig(e){let t=this._config?.device_id;this._config=e,this._unsubscribe&&t!==e.device_id&&this._subscribe()}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),$t(),this.hass&&this._config&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.(),this._unsubscribe=void 0,ie()}_subscribe(){this._unsubscribe?.(),this._problem=void 0;let{device_id:e}=this._config;this._unsubscribe=be(this.hass,{type:"kinderarbeit/subscribe_child",...e&&{device_id:e}},t=>this._receive(t),t=>{this._problem=this._t(t)})}_receive(e){if(!e.child){this._view=this._nextView=void 0,this._problem=this._t("child_gone");return}this._problem=void 0,this._stamped?this._nextView=e:this._show(e)}_show(e){let t=this._view;this._view=e,!(t?.child.id!==e.child.id||e.balance<=t.balance)&&this.updateComplete.then(()=>{let n=this.renderRoot.querySelector(".pts");n&&(V()||n.animate([{scale:1.3},{scale:1}],{duration:400,easing:"ease-out"}),this._throwConfetti(n),this._config?.mute||Be(e.child.sound))})}_throwConfetti(e){let t=this.renderRoot.querySelector(".pts ha-icon");xt(this._view.child.confetti,e,t?kt(t):void 0)}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=M(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&this._config&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let t=this.renderRoot.querySelector("dialog");t&&!t.open&&t.showModal()}}async _call(e,t){try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1),!0}catch(n){return A(this,ee(n)),!1}}async _once(e){if(!this._busy){this._busy=!0;try{await e()}finally{this._busy=!1}}}_finish(e){let t=this._view.child.view==="simple";if(e.points_mode==="proposal"||e.repeatable&&!t){this._sheet={task:e,points:Math.min(e.points||3,e.max_points??9999)};return}this._once(()=>this._stamp(e))}async _stamp(e){this._stamped=e.id,this._config?.mute||Tt();let t=Et(si),[n]=await Promise.all([this._call("submit_task",{task_id:e.id,device_id:this._view.child.device_id}),Et(150)]);if(n){let a=this.renderRoot.querySelector(".go .seal");a&&this._throwConfetti(a),this._config?.mute||Ve(this._view.child.sound),await t}this._stamped=void 0;let o=this._nextView;this._nextView=void 0,o&&this._show(o)}_take(e){this._once(async()=>{let t={task_id:e.id,device_id:this._view.child.device_id};await this._call("claim_task",t)&&(this._selected=e.id,this._config?.mute||Be(this._view.child.sound))})}_giveBack(e){this._once(()=>this._call("release_task",{task_id:e.id,device_id:this._view.child.device_id}))}_select(e){this._selected=e.id,this.updateComplete.then(()=>this.renderRoot.querySelector(".big")?.scrollIntoView({block:"nearest",behavior:V()?"auto":"smooth"}))}_handIn(e){e.preventDefault();let{task:t,points:n}=this._sheet,o=new FormData(e.target),a=String(o.get("text")??"").trim();this._once(async()=>{let l=this._view.child.device_id;(t?await this._call("submit_task",{task_id:t.id,device_id:l,...a&&{text:a},...t.points_mode==="proposal"&&{points:n}}):await this._call("request_points",{device_id:l,text:a,points:n}))&&(this._config?.mute||Ve(this._view.child.sound),this._closeSheet())})}_closeSheet(){this.renderRoot.querySelector("dialog")?.close()}_keepFocus(e){e.target.closest("button")&&e.preventDefault()}_setPoints(e){let{task:t}=this._sheet,n=t?.max_points??9999;this._sheet={...this._sheet,points:Math.max(1,Math.min(n,Math.round(e)||1))}}async _read(e){let t=this._speech?.id===e.id;t&&this._speech.loading||(ie(),t?this._speech=void 0:await this._say(this._spoken(e),e.id))}async _say(e,t){let n=this._view?.speech;if(!n)return A(this,this._t("no_voice"));ie();let o={id:t,loading:!0};this._speech=o;try{await St(this.hass,n,e,()=>this._speech!==o?!1:(this._speech=o={id:t,loading:!1},!0))}catch(a){if(this._speech!==o)return;console.warn("Kinderarbeit:",ee(a)),A(this,this._t("voice_failed"))}finally{this._speech===o&&(this._speech=void 0)}}_isLoading(e){return this._speech?.id===e.id&&this._speech.loading}_spoken(e){let t=e.lock_reason?this._why(e):e.description;return[e.title,t].filter(Boolean).join(". ")}_why(e){return e.lock_reason==="missed"?this._t("missed"):e.lock_reason==="dependencies"?this._t("first",{titles:e.waits_for.join(", ")}):this._t("from",{time:this._time(e.available_from)})}_time(e){return Q(this.hass,e)}_duration(e){return e>=3600?this._t("hours",{n:Math.round(e/360)/10}):this._t("minutes",{n:Math.round(e/60)})}render(){if(!this.hass)return p;let e=this._view;if(!e||this._problem)return d`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`;let{child:t}=e,n=t.view==="simple";return d`<ha-card
      class=${b({simple:n})}
      style=${N({"--kid":Y(t)})}
    >
      <header>
        <span class="badge">
          ${t.picture?d`<img src=${t.picture} alt="" />`:ge(t.name)}
        </span>
        <div class="who">
          <h2>${t.name}</h2>
          ${this._progress(e.progress)}
        </div>
        <span
          class=${b({pts:!0,debt:e.balance<0})}
          aria-label="${e.balance} ${e.currency.name}"
          >${this._amount(e.balance)}</span
        >
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks","mdi:format-list-checks")}
        ${this._tabButton("today","mdi:receipt-text")}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="today"?this._today(e.today):n?this._simpleTasks(e):this._tasks(e)}
      </div>
      ${this._sheet?this._dialog(this._sheet):p}
    </ha-card>`}_amount(e){return d`<span class="amount"
      >${typeof e=="number"?X(e):e}<ha-icon
        .icon=${this._view.currency.icon}
      ></ha-icon
    ></span>`}_progress(e){let t=e.length;if(!t)return p;let n=e.filter(o=>o==="done").length;return d`<div
      class="holes"
      role="img"
      aria-label=${this._t("progress",{done:n,total:t})}
    >
      ${t>12?d`<b>${n}/${t}</b>`:e.map(o=>d`<i class=${o}></i>`)}
    </div>`}_tabButton(e,t){return d`<button
      role="tab"
      aria-selected=${this._tab===e}
      @click=${()=>{this._tab=e}}
    >
      <ha-icon .icon=${t}></ha-icon>${this._t(e)}
    </button>`}_icon(e){return e.image?d`<img src=${e.image} alt="" />`:d`<ha-icon .icon=${e.icon??"mdi:clipboard-check-outline"}></ha-icon>`}_seal(){return d`<span class="seal" aria-hidden="true"
      ><ha-icon icon="mdi:check-bold"></ha-icon>${this._t("done")}</span
    >`}_color(e){return N({"--task":je(e.icon??e.title,ni)})}_split(e){let t=[...e.tasks].sort(Ct);return{open:t.filter(n=>!n.lock_reason),locked:t.filter(n=>n.lock_reason)}}_allDone(e){return d`<div class="none">
      <ha-icon .icon=${e.progress.includes("done")?"mdi:party-popper":"mdi:sofa"}></ha-icon>
      ${this._t("all_done")}
    </div>`}_tasks(e){let{open:t,locked:n}=this._split(e);return d`
      ${t.length?v(t,o=>o.id,o=>this._ticket(o)):this._allDone(e)}
      ${e.pool.length?d`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${v(e.pool,o=>o.id,o=>this._note(o))}</div>
          </section>`:p}
      ${n.length?d`<h3>${this._t("locked")}</h3>
            ${v(n,o=>o.id,o=>this._lockedTicket(o))}`:p}
      ${this._addButton()}
    `}_addButton(){return d`<button
      class="add"
      @click=${()=>{this._sheet={points:3}}}
    >
      <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
    </button>`}_tile(e,t){let n=e.points&&!t.includes("off");return d`<button
      class="tile ${t}"
      data-id=${e.id}
      style=${t?p:this._color(e)}
      @click=${()=>this._select(e)}
    >
      ${this._icon(e)}
      <span class="name">${e.title}</span>
      ${n?this._amount(e.points):p}
      ${t==="off"?d`<span class="why"
            ><ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}</span
          >`:p}
    </button>`}_ticket(e){let t=e.points_mode==="proposal",n=ve(e),o=[n&&this._t("until",{time:this._time(n)}),t&&this._t("you_propose")].filter(Boolean);return d`<div data-id=${e.id}>
      <button
        class=${b({ticket:!0,go:this._stamped===e.id})}
        style=${this._color(e)}
        @click=${()=>this._finish(e)}
      >
        <span class="icon">${this._icon(e)}</span>
        <span class="text">
          <b>${e.title}</b>
          ${e.rejected?d`<small class="again"
                >${this._t("again")}${e.rejection_reason?`: ${e.rejection_reason}`:""}</small
              >`:e.description?d`<small class="how">${e.description}</small>`:p}
          ${e.mandatory||o.length?d`<small
                >${e.mandatory?d`<em>${this._t("must")}</em>`:p}
                ${o.join(" · ")}</small
              >`:p}
        </span>
        <span class="stub">
          ${t?this._amount("?"):e.points?this._amount(e.points):d`<ha-icon icon="mdi:check-bold"></ha-icon>`}
        </span>
        ${this._seal()}
      </button>
      ${e.from_pool?d`<button class="back" @click=${()=>this._giveBack(e)}>
            <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
          </button>`:p}
    </div>`}_lockedTicket(e){let t=e.lock_reason==="missed";return d`<div
      class=${b({ticket:!0,off:!0,missed:t})}
      data-id=${e.id}
    >
      <span class="icon">${this._icon(e)}</span>
      <span class="text">
        <b>${e.title}</b>
        <small
          ><ha-icon .icon=${this._lockIcon(e)}></ha-icon><span>${this._why(e)}</span></small
        >
      </span>
    </div>`}_lockIcon(e){return e.lock_reason==="missed"?"mdi:close-thick":e.lock_reason==="dependencies"?"mdi:lock":"mdi:clock-outline"}_note(e){return d`<div class="note" data-id=${e.id}>
      ${this._icon(e)}
      <b>${e.title}</b>
      <small
        >${[e.claim_timeout&&this._t("time_left",{time:this._duration(e.claim_timeout)}),e.deadline&&this._t("until",{time:this._time(e.deadline)})].filter(Boolean).join(" · ")}</small
      >
      <button ?disabled=${!!e.lock_reason} @click=${()=>this._take(e)}>
        ${e.lock_reason?this._why(e):d`${this._t("take")}${e.points?this._amount(e.points):p}`}
      </button>
    </div>`}_simpleTasks(e){let{open:t,locked:n}=this._split(e),o=[...t.map(l=>[l,""]),...e.pool.filter(l=>!l.lock_reason).map(l=>[l,"pin"]),...n.map(l=>[l,"off"])],a=o.find(([l])=>l.id===this._selected)??o.find(([,l])=>l==="");return d`
      ${a?this._bigTicket(...a):this._allDone(e)}
      <div class="grid">
        ${v(o.filter(l=>l!==a),([l])=>l.id,l=>this._tile(...l))}
      </div>
      ${this._addButton()}
    `}_bigTicket(e,t){let n=this._isLoading(e);return d`<div
      class=${b({big:!0,off:t==="off",go:this._stamped===e.id})}
      style=${this._color(e)}
    >
      <div class="picture">
        ${this._icon(e)}
        <button
          class=${b({say:!0,speaking:this._speech?.id===e.id&&!n})}
          aria-busy=${n}
          aria-label=${this._t("read_aloud",{title:e.title})}
          @click=${()=>this._read(e)}
        >
          <ha-icon icon="mdi:volume-high"></ha-icon>
          ${n?d`<span class="ring"></span>`:p}
        </button>
      </div>
      ${t===""&&e.from_pool?d`<button
            class="undo"
            aria-label=${this._t("give_back")}
            @click=${()=>this._giveBack(e)}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:p}
      <h3>${e.title}</h3>
      ${e.points&&e.points_mode==="fixed"?this._amount(e.points):p}
      <hr />
      ${t==="off"?d`<p class="locked">
            <ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}
          </p>`:t==="pin"?d`<button class="press" @click=${()=>this._take(e)}>
              <ha-icon icon="mdi:hand-back-right"></ha-icon>${this._t("take")}
            </button>`:d`<button class="press" @click=${()=>this._finish(e)}>
              <ha-icon icon="mdi:stamper"></ha-icon>${this._t("done")}
            </button>`}
      ${this._seal()}
    </div>`}_today({total:e,entries:t}){return t.length?d`<div class="receipt">
      <h3>${this._t("today")}</h3>
      ${v(t,n=>n.id,n=>this._line(n))}
      <div class="sum"><span>${this._t("total")}</span>${this._amount(U(e))}</div>
    </div>`:d`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
      </div>`}_line(e){let t=e.points<0?"deduction":"bonus",n={task:"mdi:check-bold",request:"mdi:hand-heart",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:close-thick",missed:"mdi:close-thick",reversal:"mdi:undo-variant",waiting:"mdi:timer-sand",rejected:"mdi:thumb-down"}[e.type],o={task:void 0,request:void 0,manual:e.title?this._t(t):void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),waiting:this._t("waiting"),rejected:this._t("rejected")}[e.type],a=e.type==="waiting"||!e.points;return d`<div
      class=${b({line:!0,quiet:e.type==="waiting",minus:e.points<0})}
    >
      <time>${this._time(e.at)}</time>
      <ha-icon .icon=${e.icon??n}></ha-icon>
      <span>
        ${e.title??this._t(t)}
        ${o||e.note?d`<small>${[o,e.note].filter(Boolean).join(": ")}</small>`:p}
      </span>
      <b
        >${e.points?a?`(${e.points})`:U(e.points):d`<ha-icon
              .icon=${e.type==="task"?"mdi:check-bold":n}
            ></ha-icon>`}</b
      >
    </div>`}_dialogTop(e){return d`<div class="top">
      <h3>${e}</h3>
      <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
        <ha-icon icon="mdi:close-thick"></ha-icon>
      </button>
    </div>`}_dialog({task:e,points:t}){let n=e?.title??this._t("what_did_you_do"),o=!e||e.points_mode==="proposal";return d`<dialog
      aria-label=${n}
      @close=${()=>{this._sheet=void 0}}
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
        ${o?d`<div class="steps" @mousedown=${this._keepFocus}>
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
            </div>`:p}
        <button class="press" ?disabled=${this._busy}>
          ${this._t("hand_in")}
        </button>
      </form>
    </dialog>`}};var Pt=K`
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
  .icons {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
  }
  .icons button {
    display: grid;
    place-items: center;
    height: 44px;
    border-radius: 10px;
  }
  .icons ha-icon {
    font-size: 26px;
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
    }
  }
`;var oi={mandatory:"mdi:exclamation-thick",pool:"mdi:pin",extra:"mdi:hand-heart"},j="pool",zt=8,ai=350,Rt=["mdi:broom","mdi:bed","mdi:silverware-fork-knife","mdi:dishwasher","mdi:trash-can","mdi:washing-machine","mdi:toothbrush","mdi:tshirt-crew","mdi:bag-personal","mdi:book-open-variant","mdi:cart","mdi:dog","mdi:watering-can","mdi:music"],ye=class extends y{constructor(){super(...arguments);this._shown=zt;this._changed={};this._t=M("en");this._busy=!1}static{this.styles=Pt}static{this.properties={hass:{attribute:!1},_view:{state:!0},_problem:{state:!0},_open:{state:!0},_shown:{state:!0},_changed:{state:!0},_sheet:{state:!0}}}static getStubConfig(){return{}}static getConfigForm(){return{schema:[]}}setConfig(){}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this.hass&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.(),this._unsubscribe=void 0}_subscribe(){this._unsubscribe?.(),this._problem=void 0,this._unsubscribe=be(this.hass,{type:"kinderarbeit/subscribe_parent"},e=>{this._view=e.children?e:void 0,this._problem=e.children?void 0:this._t("not_allowed")},e=>{this._problem=this._t(e)})}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=M(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let t=this.renderRoot.querySelector("dialog");t&&!t.open&&t.showModal()}}async _call(e,t,n=!1){try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1,n)??{}}catch(o){A(this,ee(o));return}}async _once(e){if(!this._busy){this._busy=!0;try{await e(),await new Promise(t=>setTimeout(t,ai))}finally{this._busy=!1}}}_finish(e,t){this._once(async()=>{await this._call(e,t)&&this._close()})}_close(){this.renderRoot.querySelector("dialog")?.close()}_approve(e){this._once(async()=>{for(let{id:t,points:n}of e){let o=this._changed[t];if(o===void 0&&n===null){A(this,this._t("points_missing"));continue}await this._call("approve_submission",{submission_id:t,...o!==void 0&&{points:o}})}})}_reject(e,t,{work:n,deadline:o,canRepeat:a,revoke:l}){let r=!!o&&Date.parse(o)<=Date.now();this._sheet={kind:"reject",id:e,title:t,work:n,revoke:l,canRepeat:a,late:r,final:!1}}_tickOff(e){this._once(async()=>{let t=await this._call("submit_task",{task_id:e.id,...e.points_mode==="proposal"&&{points:e.points}},!0);t?.response&&(t.response.status==="pending"&&await this._call("approve_submission",{submission_id:t.response.id}),this._close())})}_delete(e){this._once(async()=>{await this._call("delete_task",{task_id:e.id})&&(this._close(),A(this,this._t("deleted",{title:e.title})))})}_create(e,t){let{targets:n}=this._sheet,o=n.includes(j),a=this._view;this._once(async()=>{let l=await this._call(e,{...t,...o?{pool:o}:{device_id:n}},!0);if(!l?.response)return;let{created:r,skipped:h}=l.response,u=m=>[...new Set(m)],c=u(h.map(({template:m,reason:f})=>this._t(f==="exists"?"exists":"too_late",{title:a.templates.find(({key:g})=>g===m)?.title??m})));r.length&&c.unshift(this._t("created",{titles:u(r.map(({title:m})=>m)).join(", ")})),this._close(),A(this,c.join(" "))})}_submitSheet(e){e.preventDefault();let t=this._sheet,n=new FormData(e.target),o=l=>String(n.get(l)??"").trim(),a=(l,r=l)=>o(l)&&{[r]:o(l)};t.kind==="points"?this._finish("add_points",{device_id:t.kid.device_id,points:t.take?-t.points:t.points,...a("reason")}):t.kind==="reject"?this._finish("reject_submission",{submission_id:t.id,...a("reason"),...a("deadline","new_deadline"),...t.final&&{final:!0}}):t.kind==="new"?this._create("create_task",{title:o("title"),icon:t.icon,points:t.points,mandatory:n.has("mandatory"),...a("deadline")}):this._finish("update_task",{task_id:t.task.id,deadline:o("deadline")})}render(){if(!this.hass)return p;let e=this._view;if(!e||this._problem)return d`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`;let t=e.approvals.length;return d`<ha-card>
      <header>
        <ha-icon icon="mdi:shield-account"></ha-icon>
        <h2>${this._t("parents")}</h2>
        ${t?d`<span class="count">${t}</span>`:p}
      </header>
      <section class="urgent">
        ${t?p:d`<p class="calm">
              <ha-icon icon="mdi:check-circle"></ha-icon>${this._t("nothing_to_do")}
            </p>`}
        ${v(e.approvals,({id:n})=>n,n=>this._approval(n))}
        ${e.approvals.length>1?d`<button class="wide" @click=${()=>this._approve(e.approvals)}>
              <ha-icon icon="mdi:check-all"></ha-icon>${this._t("approve_all",{n:e.approvals.length})}
            </button>`:p}
      </section>
      <section>
        <h3>${this._t("children")}</h3>
        ${e.children.length?v(e.children,({id:n})=>n,n=>this._kid(n)):d`<p>${this._t("no_children")}</p>`}
        ${e.children.length?this._board(e.pool):p}
      </section>
      <section>
        <h3>${this._t("log")}</h3>
        ${e.log.length?this._log(e.log):d`<p>${this._t("nothing_yet")}</p>`}
      </section>
      ${this._sheet?this._dialog(this._sheet):p}
    </ha-card>`}_amount(e){return d`<span class="amount"
      >${e}<ha-icon .icon=${this._view.currency.icon}></ha-icon
    ></span>`}_tag(e){let t=e&&oi[e];return t?d`<span class="tag ${e}"
      ><ha-icon .icon=${t}></ha-icon>${this._t(`kind_${e}`)}</span
    >`:p}_face(e){return e?d`<span class="face" style=${N({"--kid":Y(e)})}
      >${e.picture?d`<img src=${e.picture} alt="" />`:ge(e.name)}</span
    >`:d`<span class="face"><ha-icon icon="mdi:bulletin-board"></ha-icon></span>`}_kidOf(e){return this._view.children.find(t=>t.id===e)}_approval(e){let{id:t,title:n,text:o,points:a,proposed:l,automatic:r,at:h}=e,u=this._kidOf(e.child_id),c=this._changed[t]??a,m=[u?.name,Q(this.hass,h),r&&this._t("by_deadline"),a!==null&&(l?this._t("suggested",{n:a}):c!==a&&this._t("original_points",{n:a}))].filter(Boolean);return d`<article>
      ${this._face(u)}
      <div class="what">
        <b>${n}</b>
        <small>${this._tag(e.kind)}${m.join(" · ")}</small>
        ${o?d`<q>${o}</q>`:p}
      </div>
      <div class="decide">
        ${this._stepper(c??0,0,f=>{this._changed={...this._changed,[t]:f}})}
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
    </article>`}_stepper(e,t,n){let o=a=>{let l=Math.max(t,Math.min(9999,Math.round(a)||0));return n(l),l};return d`<div
      class="stepper"
      @mousedown=${a=>{a.target.closest("button")&&a.preventDefault()}}
    >
      <button type="button" aria-label=${this._t("less")} @click=${()=>o(e-1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <label class="amount">
        <input
          type="number"
          inputmode="numeric"
          min=${t}
          aria-label=${this._view.currency.name}
          .value=${String(e)}
          @change=${a=>{let l=a.target;l.value=String(o(Number(l.value)))}}
        /><ha-icon .icon=${this._view.currency.icon}></ha-icon>
      </label>
      <button type="button" aria-label=${this._t("more")} @click=${()=>o(e+1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`}_toggle(e){this._open=this._open===e?void 0:e}_kid(e){let t=e.progress.filter(a=>a==="done").length,n=e.progress.length,o=this._open===e.id;return d`<div class="kid" style=${N({"--kid":Y(e)})}>
      <button class="row" aria-expanded=${o} @click=${()=>this._toggle(e.id)}>
        ${this._face(e)}
        <span class="what">
          <b>${e.name}</b>
          <small>${n?this._t("counts",{done:t,total:n}):this._t("no_tasks")}</small>
          ${n?d`<span class="bar"
                >${[...e.progress].sort((a,l)=>Mt[a]-Mt[l]).map(a=>d`<i class=${a}></i>`)}</span
              >`:p}
        </span>
        <span class=${b({balance:!0,debt:e.balance<0})}
          >${this._amount(X(e.balance))}</span
        >
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${o?this._tasks(e.tasks,e):p}
      <div class="controls">
        <button
          @click=${()=>{this._sheet={kind:"points",kid:e,points:1,take:!1}}}
        >
          <ha-icon icon="mdi:plus-minus-variant"></ha-icon>${this._view.currency.name}
        </button>
        <button @click=${()=>this._newTask(e.device_id)}>
          <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
        </button>
      </div>
    </div>`}_newTask(e){this._sheet={kind:"new",targets:[e],points:1,icon:Rt[0]}}_board(e){let t=this._open===j;return d`<div class="kid board">
      <button
        class="row"
        aria-expanded=${t}
        ?disabled=${!e.length}
        @click=${()=>this._toggle(j)}
      >
        ${this._face()}
        <span class="what"><b>${this._t("board")}</b></span>
        <span class="balance">${e.length}</span>
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${t?this._tasks(e):p}
      <div class="controls">
        <button @click=${()=>this._newTask(j)}>
          <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
        </button>
      </div>
    </div>`}_tasks(e,t){return e.length?d`<div class="tasks">
      ${v(e,({id:n})=>n,n=>d`<button
          class=${b({task:!0,off:!!n.lock_reason})}
          @click=${()=>{this._sheet={kind:"task",task:n,kid:t}}}
        >
          <ha-icon .icon=${n.icon??"mdi:clipboard-check-outline"}></ha-icon>
          <span class="what">
            <span>${n.title}</span>
            ${this._facts(n,t)}
          </span>
          ${n.points?this._amount(n.points):p}
        </button>`)}
    </div>`:d`<p class="tasks">${this._t("all_done")}</p>`}_facts(e,t){let n=l=>Q(this.hass,l),o=[e.lock_reason==="missed"&&this._t("missed"),e.lock_reason==="dependencies"&&this._t("first",{titles:e.waits_for.join(", ")}),e.lock_reason==="not_yet_available"&&this._t("from",{time:n(e.available_from)}),e.deadline&&e.lock_reason!=="missed"&&this._t("until",{time:n(e.deadline)})].filter(Boolean),a=e.kind==="pool"&&!t?p:this._tag(e.kind);return o.length||a!==p?d`<small>${a}${o.join(" · ")}</small>`:p}_log(e){let t=this.hass,n=e.slice(0,this._shown);return d`${v(n,({id:o})=>o,(o,a)=>d`${a&&J(t,o.at,n[a-1].at)?p:d`<h4>${this._day(o.at)}</h4>`}${this._line(o)}`)}
    ${e.length>n.length?d`<button
          class="wide"
          @click=${()=>{this._shown+=3*zt}}
        >
          ${this._t("show_more")}
        </button>`:p}`}_day(e){let t=this.hass,n=Date.now();return J(t,e,new Date(n))?this._t("today"):J(t,e,new Date(n-864e5))?this._t("yesterday"):B(t,e,{weekday:"long",day:"numeric",month:"long"})}_line(e){let t=this._kidOf(e.child_id),n=this._t(e.points<0?"deduction":"bonus"),o={task:void 0,request:void 0,manual:e.title?n:void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:this._t("taken_back"),waiting:this._t("waits_automation"),rejected:this._t("rejected")}[e.type],a={task:"mdi:check-bold",request:"mdi:check-bold",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:clock-alert",missed:"mdi:clock-alert",reversal:"mdi:undo-variant",waiting:"mdi:timer-sand",rejected:"mdi:close-thick"}[e.type],l=["task","request","manual"].includes(e.type)&&e.points>=0,r=e.type==="waiting"?"":l?"good":"bad",h=[o,e.note].filter(Boolean).join(": "),u=e.points&&e.type!=="waiting";return d`<div class="line">
      <span class="type ${r}"
        ><ha-icon .icon=${a}></ha-icon
      ></span>
      <span class="what">
        <span>${e.title??n}</span>
        <small class="facts"
          >${this._tag(e.kind)}<span
            >${[t?.name,De(this.hass,e.at)].filter(Boolean).join(" · ")}</span
          >${e.actor?this._actor(e.actor,t):p}</small
        >
        ${h?d`<small>${h}</small>`:p}
      </span>
      ${u?d`<span class=${b({minus:e.points<0})}
            >${this._amount(U(e.points))}</span
          >`:p}
      ${e.submission_id?d`<button
            class="undo"
            aria-label="${this._t("revoke")}: ${e.title}"
            title=${this._t("revoke")}
            @click=${()=>this._reject(e.submission_id,e.title??"",{work:e.kind,deadline:e.deadline,canRepeat:e.can_repeat,revoke:!0})}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:p}
    </div>`}_actor(e,t){let n=e.type==="user",o=e.name??this._t(n?"someone":e.type),a=n?this._face({...e,name:o}):d`<ha-icon
          .icon=${e.type==="time"?"mdi:clock-outline":"mdi:robot"}
        ></ha-icon>`,l=n&&e.id===t?.id;return d`<span class="actor" role="img" aria-label=${this._t("by",{name:o})}
      >${a}${l?p:o}</span
    >`}_dialog(e){let[t,n]={points:()=>this._pointsForm(e),new:()=>this._newForm(e),task:()=>this._taskForm(e),reject:()=>this._rejectForm(e)}[e.kind]();return d`<dialog
      aria-label=${t}
      @close=${()=>{this._sheet=void 0}}
    >
      <form @submit=${this._submitSheet}>
        <div class="top">
          <h3>${t}</h3>
          <button type="button" aria-label=${this._t("close")} @click=${this._close}>
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        ${n}
      </form>
    </dialog>`}_choice(e,t,n){return d`<button type="button" class="chip" aria-pressed=${t} @click=${n}>
      ${e}
    </button>`}_pointsForm(e){let t=n=>{this._sheet={...e,...n}};return[this._t("points_for",{points:this._view.currency.name,name:e.kid.name}),d`<div class="chips two">
          ${this._choice(this._t("give"),!e.take,()=>t({take:!1}))}
          ${this._choice(this._t("take_away"),e.take,()=>t({take:!0}))}
        </div>
        ${this._stepper(e.points,1,n=>t({points:n}))}
        <div class="chips">
          ${[1,5,10,20].map(n=>this._choice(n,n===e.points,()=>t({points:n})))}
        </div>
        <label
          >${this._t("reason")}
          <input name="reason" maxlength="200" placeholder=${this._t("example_reason")} />
        </label>
        <button class="solid">
          ${this._t("book")}
          ${this._amount(U(e.take?-e.points:e.points))}
        </button>`]}_newForm(e){let{children:t,templates:n,groups:o}=this._view,a=r=>{this._sheet={...e,...r}},l=r=>{let h=e.targets.filter(c=>c!==j),u=h.filter(c=>c!==r);u.length===h.length&&u.push(r),u.length&&a({targets:u})};return[this._t("task_for"),d`<div class="chips" role="group" aria-label=${this._t("whom")}>
          ${t.map(r=>this._choice(d`${this._face(r)}${r.name}`,e.targets.includes(r.device_id),()=>l(r.device_id)))}
          ${this._choice(d`${this._face()}${this._t("board")}`,e.targets.includes(j),()=>a({targets:[j]}))}
        </div>
        ${n.length?d`<h4>${this._t("from_template")}</h4>
              <div class="chips scroll">
                ${o.map(({key:r,name:h})=>d`<button
                    type="button"
                    class="chip"
                    @click=${()=>this._create("create_group_tasks",{group:r})}
                  >
                    <ha-icon icon="mdi:playlist-star"></ha-icon>${h}
                  </button>`)}
                ${n.map(({key:r,title:h,icon:u})=>d`<button
                    type="button"
                    class="chip"
                    @click=${()=>this._create("create_task",{template:r})}
                  >
                    <ha-icon .icon=${u??"mdi:clipboard-check-outline"}></ha-icon>${h}
                  </button>`)}
              </div>
              <h4>${this._t("own_task")}</h4>`:p}
        <label
          >${this._t("title")}
          <input name="title" maxlength="100" required pattern=".*\\S.*" />
        </label>
        <div class="icons" role="group" aria-label=${this._t("icon")}>
          ${Rt.map(r=>d`<button
              type="button"
              aria-label=${r.slice(4).replaceAll("-"," ")}
              aria-pressed=${r===e.icon}
              @click=${()=>a({icon:r})}
            >
              <ha-icon .icon=${r}></ha-icon>
            </button>`)}
        </div>
        <div class="pair">
          ${this._stepper(e.points,0,r=>a({points:r}))}
          <label>${this._t("by_time")}<input type="time" name="deadline" /></label>
        </div>
        <label class="check"
          ><input type="checkbox" name="mandatory" />${this._t("must_be_done")}</label
        >
        <button class="solid">${this._t("create")}</button>`]}_taskForm({task:e,kid:t}){let n=e.lock_reason==="missed",o=this._view.children.filter(l=>l.id!==t?.id),a=l=>this._finish("assign_task",{task_id:e.id,...l});return[e.title,d`${e.description?d`<p>${e.description}</p>`:p}
        ${this._facts(e,t)}
        ${n?d`<label
                >${this._t("again_until")}<input type="time" name="deadline" required
              /></label>
              <button class="solid">${this._t("reopen")}</button>`:d`${t&&!e.lock_reason?d`<button
                    type="button"
                    class="solid"
                    @click=${()=>this._tickOff(e)}
                  >
                    <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("tick_off")}
                  </button>`:p}
              <h4>${this._t("assign")}</h4>
              <div class="chips">
                ${o.map(l=>d`<button
                    type="button"
                    class="chip"
                    @click=${()=>a({device_id:l.device_id})}
                  >
                    ${this._face(l)}${l.name}
                  </button>`)}
                ${t&&!e.repeatable?d`<button
                      type="button"
                      class="chip"
                      @click=${()=>a({pool:!0})}
                    >
                      ${this._face()}${this._t("board")}
                    </button>`:p}
              </div>`}
        <button type="button" class="wide danger" @click=${()=>this._delete(e)}>
          <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
        </button>`]}_rejectForm(e){let t=h=>d`<button
        type="button"
        class="chip"
        @click=${()=>{this.renderRoot.querySelector("[name=reason]").value=h}}
      >
        ${h}
      </button>`,n=e.work==="extra",o=e.canRepeat&&!e.final,a=h=>{this._sheet={...e,final:h}},l=n?o?["say_more","too_many"]:["goes_without_saying","not_agreed"]:o?["not_good","do_again"]:["not_done","too_long"],r=o?"give_back_to_child":e.revoke?"revoke":"reject";return[this._t(o?"reject_title":"reject_final_title",{title:e.title}),d`${e.canRepeat?d`<div class="chips two">
              ${this._choice(this._t(n?"rework":"back_to_child"),o,()=>a(!1))}
              ${this._choice(this._t("no_second_try"),!o,()=>a(!0))}
            </div>`:p}
        <label
          >${this._t(o?n?"rework_why":"reject_why":"reason")}<input name="reason" maxlength="200" />
        </label>
        <div class="chips">
          ${l.map(h=>t(this._t(h)))}
        </div>
        ${o&&!n?d`<label
              >${this._t(e.late?"deadline_needed":"again_until")}
              <input type="time" name="deadline" ?required=${e.late} />
            </label>`:p}
        ${e.canRepeat&&!o&&!n?d`<small>${this._t("final_hint")}</small>`:p}
        <button class=${o?"solid":"solid danger"}>${this._t(r)}</button>`]}},Mt={done:0,missed:1,open:2};var Ue=navigator.language.startsWith("de");Le({type:"kinderarbeit-child-card",name:"Kinderarbeit",description:Ue?"Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag.":"A child's punch card: tasks, notice board and the day.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},xe);Le({type:"kinderarbeit-parent-card",name:Ue?"Kinderarbeit für Eltern":"Kinderarbeit for parents",description:Ue?"Freigaben, alle Kinder auf einen Blick und was passiert ist.":"Approvals, all children at a glance and what happened.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},ye);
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
