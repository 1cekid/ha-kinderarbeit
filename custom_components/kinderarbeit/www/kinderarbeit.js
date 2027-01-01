var be=globalThis,ve=be.ShadowRoot&&(be.ShadyCSS===void 0||be.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,nt=Symbol(),Ct=new WeakMap,ne=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==nt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(ve&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Ct.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Ct.set(e,n))}return n}toString(){return this.cssText}},Pt=o=>new ne(typeof o=="string"?o:o+"",void 0,nt),k=(o,...n)=>{let e=o.length===1?o[0]:n.reduce((t,i,s)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+o[s+1],o[0]);return new ne(e,o,nt)},zt=(o,n)=>{if(ve)o.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),i=be.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,o.appendChild(t)}},st=ve?o=>o:o=>o instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Pt(e)})(o):o;var{is:Ei,defineProperty:Ci,getOwnPropertyDescriptor:Pi,getOwnPropertyNames:zi,getOwnPropertySymbols:Mi,getPrototypeOf:Di}=Object,xe=globalThis,Mt=xe.trustedTypes,Ri=Mt?Mt.emptyScript:"",Oi=xe.reactiveElementPolyfillSupport,se=(o,n)=>o,ot={toAttribute(o,n){switch(n){case Boolean:o=o?Ri:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,n){let e=o;switch(n){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},Rt=(o,n)=>!Ei(o,n),Dt={attribute:!0,type:String,converter:ot,reflect:!1,useDefault:!1,hasChanged:Rt};Symbol.metadata??=Symbol("metadata"),xe.litPropertyMetadata??=new WeakMap;var D=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=Dt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(n,t,e);i!==void 0&&Ci(this.prototype,n,i)}}static getPropertyDescriptor(n,e,t){let{get:i,set:s}=Pi(this.prototype,n)??{get(){return this[e]},set(a){this[e]=a}};return{get:i,set(a){let r=i?.call(this);s?.call(this,a),this.requestUpdate(n,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??Dt}static _$Ei(){if(this.hasOwnProperty(se("elementProperties")))return;let n=Di(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(se("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(se("properties"))){let e=this.properties,t=[...zi(e),...Mi(e)];for(let i of t)this.createProperty(i,e[i])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let i of t)e.unshift(st(i))}else n!==void 0&&e.push(st(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return zt(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),i=this.constructor._$Eu(n,t);if(i!==void 0&&t.reflect===!0){let s=(t.converter?.toAttribute!==void 0?t.converter:ot).toAttribute(e,t.type);this._$Em=n,s==null?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(n,e){let t=this.constructor,i=t._$Eh.get(n);if(i!==void 0&&this._$Em!==i){let s=t.getPropertyOptions(i),a=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:ot;this._$Em=i;let r=a.fromAttribute(e,s.type);this[i]=r??this._$Ej?.get(i)??r,this._$Em=null}}requestUpdate(n,e,t,i=!1,s){if(n!==void 0){let a=this.constructor;if(i===!1&&(s=this[n]),t??=a.getPropertyOptions(n),!((t.hasChanged??Rt)(s,e)||t.useDefault&&t.reflect&&s===this._$Ej?.get(n)&&!this.hasAttribute(a._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:i,wrapped:s},a){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,a??e??this[n]),s!==!0||a!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),i===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,s]of this._$Ep)this[i]=s;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,s]of t){let{wrapped:a}=s,r=this[i];a!==!0||this._$AL.has(i)||r===void 0||this.C(i,void 0,s,r)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};D.elementStyles=[],D.shadowRootOptions={mode:"open"},D[se("elementProperties")]=new Map,D[se("finalized")]=new Map,Oi?.({ReactiveElement:D}),(xe.reactiveElementVersions??=[]).push("2.1.2");var rt=globalThis,Ot=o=>o,ye=rt.trustedTypes,jt=ye?ye.createPolicy("lit-html",{createHTML:o=>o}):void 0,lt="$lit$",R=`lit$${Math.random().toFixed(9).slice(2)}$`,dt="?"+R,ji=`<${dt}>`,U=document,ae=()=>U.createComment(""),re=o=>o===null||typeof o!="object"&&typeof o!="function",ct=Array.isArray,It=o=>ct(o)||typeof o?.[Symbol.iterator]=="function",at=`[ 	
\f\r]`,oe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Bt=/-->/g,Lt=/>/g,q=RegExp(`>|${at}(?:([^\\s"'>=/]+)(${at}*=${at}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Nt=/'/g,Ht=/"/g,Vt=/^(?:script|style|textarea|title)$/i,ht=o=>(n,...e)=>({_$litType$:o,strings:n,values:e}),l=ht(1),mn=ht(2),_n=ht(3),v=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Ft=new WeakMap,K=U.createTreeWalker(U,129);function qt(o,n){if(!ct(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return jt!==void 0?jt.createHTML(n):n}var Kt=(o,n)=>{let e=o.length-1,t=[],i,s=n===2?"<svg>":n===3?"<math>":"",a=oe;for(let r=0;r<e;r++){let d=o[r],c,p,u=-1,g=0;for(;g<d.length&&(a.lastIndex=g,p=a.exec(d),p!==null);)g=a.lastIndex,a===oe?p[1]==="!--"?a=Bt:p[1]!==void 0?a=Lt:p[2]!==void 0?(Vt.test(p[2])&&(i=RegExp("</"+p[2],"g")),a=q):p[3]!==void 0&&(a=q):a===q?p[0]===">"?(a=i??oe,u=-1):p[1]===void 0?u=-2:(u=a.lastIndex-p[2].length,c=p[1],a=p[3]===void 0?q:p[3]==='"'?Ht:Nt):a===Ht||a===Nt?a=q:a===Bt||a===Lt?a=oe:(a=q,i=void 0);let m=a===q&&o[r+1].startsWith("/>")?" ":"";s+=a===oe?d+ji:u>=0?(t.push(c),d.slice(0,u)+lt+d.slice(u)+R+m):d+R+(u===-2?r:m)}return[qt(o,s+(o[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},le=class o{constructor({strings:n,_$litType$:e},t){let i;this.parts=[];let s=0,a=0,r=n.length-1,d=this.parts,[c,p]=Kt(n,e);if(this.el=o.createElement(c,t),K.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=K.nextNode())!==null&&d.length<r;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith(lt)){let g=p[a++],m=i.getAttribute(u).split(R),_=/([.?@])?(.*)/.exec(g);d.push({type:1,index:s,name:_[2],strings:m,ctor:_[1]==="."?$e:_[1]==="?"?ke:_[1]==="@"?Te:G}),i.removeAttribute(u)}else u.startsWith(R)&&(d.push({type:6,index:s}),i.removeAttribute(u));if(Vt.test(i.tagName)){let u=i.textContent.split(R),g=u.length-1;if(g>0){i.textContent=ye?ye.emptyScript:"";for(let m=0;m<g;m++)i.append(u[m],ae()),K.nextNode(),d.push({type:2,index:++s});i.append(u[g],ae())}}}else if(i.nodeType===8)if(i.data===dt)d.push({type:2,index:s});else{let u=-1;for(;(u=i.data.indexOf(R,u+1))!==-1;)d.push({type:7,index:s}),u+=R.length-1}s++}}static createElement(n,e){let t=U.createElement("template");return t.innerHTML=n,t}};function W(o,n,e=o,t){if(n===v)return n;let i=t!==void 0?e._$Co?.[t]:e._$Cl,s=re(n)?void 0:n._$litDirective$;return i?.constructor!==s&&(i?._$AO?.(!1),s===void 0?i=void 0:(i=new s(o),i._$AT(o,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(n=W(o,i._$AS(o,n.values),i,t)),n}var we=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,i=(n?.creationScope??U).importNode(e,!0);K.currentNode=i;let s=K.nextNode(),a=0,r=0,d=t[0];for(;d!==void 0;){if(a===d.index){let c;d.type===2?c=new J(s,s.nextSibling,this,n):d.type===1?c=new d.ctor(s,d.name,d.strings,this,n):d.type===6&&(c=new Se(s,this,n)),this._$AV.push(c),d=t[++r]}a!==d?.index&&(s=K.nextNode(),a++)}return K.currentNode=U,i}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},J=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=W(this,n,e),re(n)?n===h||n==null||n===""?(this._$AH!==h&&this._$AR(),this._$AH=h):n!==this._$AH&&n!==v&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):It(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==h&&re(this._$AH)?this._$AA.nextSibling.data=n:this.T(U.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,i=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=le.createElement(qt(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let s=new we(i,this),a=s.u(this.options);s.p(e),this.T(a),this._$AH=s}}_$AC(n){let e=Ft.get(n.strings);return e===void 0&&Ft.set(n.strings,e=new le(n)),e}k(n){ct(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let s of n)i===e.length?e.push(t=new o(this.O(ae()),this.O(ae()),this,this.options)):t=e[i],t._$AI(s),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=Ot(n).nextSibling;Ot(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},G=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,i,s){this.type=1,this._$AH=h,this._$AN=void 0,this.element=n,this.name=e,this._$AM=i,this.options=s,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=h}_$AI(n,e=this,t,i){let s=this.strings,a=!1;if(s===void 0)n=W(this,n,e,0),a=!re(n)||n!==this._$AH&&n!==v,a&&(this._$AH=n);else{let r=n,d,c;for(n=s[0],d=0;d<s.length-1;d++)c=W(this,r[t+d],e,d),c===v&&(c=this._$AH[d]),a||=!re(c)||c!==this._$AH[d],c===h?n=h:n!==h&&(n+=(c??"")+s[d+1]),this._$AH[d]=c}a&&!i&&this.j(n)}j(n){n===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},$e=class extends G{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===h?void 0:n}},ke=class extends G{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==h)}},Te=class extends G{constructor(n,e,t,i,s){super(n,e,t,i,s),this.type=5}_$AI(n,e=this){if((n=W(this,n,e,0)??h)===v)return;let t=this._$AH,i=n===h&&t!==h||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,s=n!==h&&(t===h||i);i&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},Se=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){W(this,n)}},Ut={M:lt,P:R,A:dt,C:1,L:Kt,R:we,D:It,V:W,I:J,H:G,N:ke,U:Te,B:$e,F:Se},Bi=rt.litHtmlPolyfillSupport;Bi?.(le,J),(rt.litHtmlVersions??=[]).push("3.3.3");var Wt=(o,n,e)=>{let t=e?.renderBefore??n,i=t._$litPart$;if(i===void 0){let s=e?.renderBefore??null;t._$litPart$=i=new J(n.insertBefore(ae(),s),s,void 0,e??{})}return i._$AI(o),i};var pt=globalThis,y=class extends D{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=Wt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return v}};y._$litElement$=!0,y.finalized=!0,pt.litElementHydrateSupport?.({LitElement:y});var Li=pt.litElementPolyfillSupport;Li?.({LitElement:y});(pt.litElementVersions??=[]).push("4.2.2");var ut=10*6e4;function mt(o,n=ut){let e=Date.parse(o)-Date.now();return e<=n?Math.max(0,e):void 0}var Ae=class extends y{constructor(){super(...arguments);this.until="";this.calm=!1}static{this.styles=k`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      width: fit-content;
      padding: 2px 9px 2px 6px;
      border-radius: 99px;
      background: #c4261c;
      color: #fff;
      font-size: 15px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    :host([calm]) {
      background: #33475b;
    }
    :host([hidden]) {
      display: none;
    }
    ha-icon {
      --mdc-icon-size: 18px;
      display: flex;
    }
    @media (prefers-reduced-motion: no-preference) {
      :host([last]:not([calm])) {
        animation: hurry 1s ease-in-out infinite;
      }
    }
    @keyframes hurry {
      50% {
        scale: 1.08;
      }
    }
  `}static{this.properties={until:{},calm:{type:Boolean,reflect:!0}}}connectedCallback(){super.connectedCallback(),this.setAttribute("role","timer"),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer)}render(){clearTimeout(this._timer);let e=mt(this.until,this.calm?1/0:ut);if(this.hidden=e===void 0,this.toggleAttribute("last",e!==void 0&&e<=6e4),e!==0&&this.isConnected){let i=e===void 0?Date.parse(this.until)-Date.now()-ut:e%1e3;this._timer=setTimeout(()=>this.requestUpdate(),Math.min(i+5,864e5))}if(e===void 0)return h;let t=Math.ceil(e/1e3);return l`<ha-icon .icon=${this.calm?"mdi:timer-sand":"mdi:timer-outline"}></ha-icon
      >${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}};var T={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},B=o=>(...n)=>({_$litDirective$:o,values:n}),z=class{constructor(n){}get _$AU(){return this._$AM._$AU}_$AT(n,e,t){this._$Ct=n,this._$AM=e,this._$Ci=t}_$AS(n,e){return this.update(n,e)}update(n,e){return this.render(...e)}};var w=B(class extends z{constructor(o){if(super(o),o.type!==T.ATTRIBUTE||o.name!=="class"||o.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(o){return" "+Object.keys(o).filter(n=>o[n]).join(" ")+" "}update(o,[n]){if(this.st===void 0){this.st=new Set,o.strings!==void 0&&(this.nt=new Set(o.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in n)n[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(n)}let e=o.element.classList;for(let t of this.st)t in n||(e.remove(t),this.st.delete(t));for(let t in n){let i=!!n[t];i===this.st.has(t)||this.nt?.has(t)||(i?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return v}});var{I:Ni}=Ut,Gt=o=>o;var Zt=o=>o.strings===void 0,Yt=()=>document.createComment(""),Q=(o,n,e)=>{let t=o._$AA.parentNode,i=n===void 0?o._$AB:n._$AA;if(e===void 0){let s=t.insertBefore(Yt(),i),a=t.insertBefore(Yt(),i);e=new Ni(s,a,o,o.options)}else{let s=e._$AB.nextSibling,a=e._$AM,r=a!==o;if(r){let d;e._$AQ?.(o),e._$AM=o,e._$AP!==void 0&&(d=o._$AU)!==a._$AU&&e._$AP(d)}if(s!==i||r){let d=e._$AA;for(;d!==s;){let c=Gt(d).nextSibling;Gt(t).insertBefore(d,i),d=c}}}return e},L=(o,n,e=o)=>(o._$AI(n,e),o),Hi={},Ee=(o,n=Hi)=>o._$AH=n,Jt=o=>o._$AH,Ce=o=>{o._$AR(),o._$AA.remove()};var Qt=(o,n,e)=>{let t=new Map;for(let i=n;i<=e;i++)t.set(o[i],i);return t},b=B(class extends z{constructor(o){if(super(o),o.type!==T.CHILD)throw Error("repeat() can only be used in text expressions")}dt(o,n,e){let t;e===void 0?e=n:n!==void 0&&(t=n);let i=[],s=[],a=0;for(let r of o)i[a]=t?t(r,a):a,s[a]=e(r,a),a++;return{values:s,keys:i}}render(o,n,e){return this.dt(o,n,e).values}update(o,[n,e,t]){let i=Jt(o),{values:s,keys:a}=this.dt(n,e,t);if(!Array.isArray(i))return this.ut=a,s;let r=this.ut??=[],d=[],c,p,u=0,g=i.length-1,m=0,_=s.length-1;for(;u<=g&&m<=_;)if(i[u]===null)u++;else if(i[g]===null)g--;else if(r[u]===a[m])d[m]=L(i[u],s[m]),u++,m++;else if(r[g]===a[_])d[_]=L(i[g],s[_]),g--,_--;else if(r[u]===a[_])d[_]=L(i[u],s[_]),Q(o,d[_+1],i[u]),u++,_--;else if(r[g]===a[m])d[m]=L(i[g],s[m]),Q(o,i[u],i[g]),g--,m++;else if(c===void 0&&(c=Qt(a,m,_),p=Qt(r,u,g)),c.has(r[u]))if(c.has(r[g])){let f=p.get(a[m]),x=f!==void 0?i[f]:null;if(x===null){let ie=Q(o,i[u]);L(ie,s[m]),d[m]=ie}else d[m]=L(x,s[m]),Q(o,i[u],x),i[f]=null;m++}else Ce(i[g]),g--;else Ce(i[u]),u++;for(;m<=_;){let f=Q(o,d[_+1]);L(f,s[m]),d[m++]=f}for(;u<=g;){let f=i[u++];f!==null&&Ce(f)}return this.ut=a,Ee(o,d),v}});var Xt="important",Fi=" !"+Xt,S=B(class extends z{constructor(o){if(super(o),o.type!==T.ATTRIBUTE||o.name!=="style"||o.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(o){return Object.keys(o).reduce((n,e)=>{let t=o[e];return t==null?n:n+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${t};`},"")}update(o,[n]){let{style:e}=o.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(n)),this.render(n);for(let t of this.ft)n[t]==null&&(this.ft.delete(t),t.includes("-")?e.removeProperty(t):e[t]=null);for(let t in n){let i=n[t];if(i!=null){this.ft.add(t);let s=typeof i=="string"&&i.endsWith(Fi);t.includes("-")||s?e.setProperty(t,s?i.slice(0,-11):i,s?Xt:""):e[t]=i}}return v}});var Y=512;function ei(o,n){let e=o.toDataURL("image/jpeg",n),[t,i]=e.split(",");if(!t?.includes("jpeg")||!i)throw new Error("The photo is empty");let s=Uint8Array.from(atob(i),a=>a.charCodeAt(0));return{blob:new Blob([s],{type:"image/jpeg"}),url:e}}async function ti(o,n){let e=await createImageBitmap(n,{imageOrientation:"from-image"}),t=Math.min(e.width,e.height),i=document.createElement("canvas");i.width=i.height=Y;let s=i.getContext("2d");s.fillStyle="#fff",s.fillRect(0,0,Y,Y),s.drawImage(e,(e.width-t)/2,(e.height-t)/2,t,t,0,0,Y,Y),e.close();let{blob:a}=ei(i,.85);return`/api/image/serve/${await ii(o,a,"child.jpg")}/${Y}x${Y}`}async function ii(o,n,e){let t=new FormData;t.append("file",n,e);let i=await o.fetchWithAuth("/api/image/upload",{method:"POST",body:t});if(!i.ok)throw new Error(i.statusText);return(await i.json()).id}async function ni(o,n){return`media-source://image_upload/${await ii(o,(await _t(n)).blob,"reference.jpg")}`}var Ii=1600;async function _t(o){let n=await createImageBitmap(o,{imageOrientation:"from-image"}),e=Math.min(1,Ii/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.round(n.width*e),t.height=Math.round(n.height*e),t.getContext("2d").drawImage(n,0,0,t.width,t.height),n.close(),ei(t,.8)}async function si(o,n,e){let{auth:t}=o;t.expired&&await t.refreshAccessToken();let i=new FormData;return i.append("file",n,"photo.jpg"),new Promise((s,a)=>{let r=new XMLHttpRequest;r.open("POST","/api/file_upload"),r.setRequestHeader("Authorization",`Bearer ${t.accessToken}`),r.responseType="json",r.upload.onprogress=({loaded:d,total:c})=>e(c?d/c:0),r.onload=()=>{let d=r.response?.file_id;r.status===200&&d?s(d):a(new Error(r.statusText||String(r.status)))},r.onerror=()=>a(new Error("The connection was lost")),r.send(i)})}function de(o,n){let e=n===void 0?void 0:Math.round(n*100);return l`<div class="status">
    <span>${o}</span>
    <div
      class="bar ${e===void 0?"endless":""}"
      role="progressbar"
      aria-label=${o}
      aria-valuenow=${e??h}
    >
      <i style="width: ${e??35}%"></i>
    </div>
  </div>`}var ze=k`
  .status {
    display: grid;
    flex: 1;
    gap: 6px;
    font-size: 15px;
    font-weight: 600;
    text-align: center;
  }
  .bar {
    overflow: hidden;
    height: 10px;
    border-radius: 5px;
    background: #8884;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--bar);
    transition: width 0.2s;
  }
  .endless i {
    animation: pass 1.1s ease-in-out infinite alternate;
  }
  @keyframes pass {
    to {
      translate: 186%;
    }
  }
`,Pe=class extends y{constructor(){super(...arguments);this.path="";this.alt="";this._failed=!1}static{this.styles=k`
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
  `}static{this.properties={path:{},alt:{},hass:{attribute:!1},_signed:{state:!0},_failed:{state:!0}}}willUpdate(e){e.has("path")&&this._sign(this.path)}async _sign(e){this._signed=void 0,this._failed=!1;try{let{connection:t}=this.hass,i=e.startsWith("media-source://")?(await t.sendMessagePromise({type:"media_source/resolve_media",media_content_id:e})).url:(await t.sendMessagePromise({type:"auth/sign_path",path:e,expires:3600})).path;this.path===e&&(this._signed=i)}catch{this.path===e&&(this._failed=!0)}}render(){return this._failed?l`<slot><ha-icon icon="mdi:image-off"></ha-icon></slot>`:this._signed?l`<img
          src=${this._signed}
          alt=${this.alt}
          @error=${()=>{this._failed=!0}}
        />`:h}};var Vi=8,Me=o=>o.filter(n=>n==="done").length;function gt(o,{mandatory:n,optional:e}){let t=(i,s)=>s.length&&o(i,{done:Me(s),total:s.length});return[t("duties",n),t("voluntary",e)].filter(Boolean).join(" · ")}function De(o,n){let{mandatory:e,optional:t}=n;if(!e.length&&!t.length)return h;let i=r=>l`<i class=${r}></i>`,s=r=>l`<ha-icon
      class=${r}
      icon=${r==="done"?"mdi:star":"mdi:star-outline"}
    ></ha-icon>`,a=(r,d)=>r.length?l`<span
          >${r.length>Vi?l`${d("done")}<b>${Me(r)}/${r.length}</b>`:r.map(d)}</span
        >`:h;return l`<span class="marks" role="img" aria-label=${gt(o,n)}
    >${a(e,i)}${a(t,s)}</span
  >`}var Re=k`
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
  .waits .stub,
  .waits > .icon,
  .tile.waits > ha-icon {
    opacity: 0.45;
  }
  .all:disabled,
  .press:disabled,
  .add > button:disabled {
    cursor: default;
  }
  .add > button:first-child:disabled {
    flex-wrap: wrap;
    color: var(--muted);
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
  .about {
    position: relative;
    /* Above what makes the whole ticket a button. */
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    width: fit-content;
    min-height: 32px;
    margin: 5px 0 3px;
    padding: 2px 4px 2px 9px;
    border-radius: 99px;
    box-shadow: inset 0 0 0 2px var(--rule);
    font-size: 15px;
    font-weight: 700;
  }
  /* Easier to hit than it looks. */
  .about::after {
    position: absolute;
    inset: -6px;
    content: "";
  }
  .about ha-icon {
    font-size: 19px;
  }
  .about.loud,
  .flag {
    background: var(--yellow);
    box-shadow: 0 2px 5px #0004;
    color: var(--dark);
  }
  .note .about {
    box-shadow: inset 0 0 0 2px #1d2b3f40;
  }
  .flag {
    position: absolute;
    top: 6px;
    right: 6px;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    font-size: 19px;
  }
  .part {
    margin-bottom: 12px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--paper);
  }
  .part.loud {
    border-inline-start: 8px solid var(--yellow);
  }
  .part h4 {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0 0 4px;
    color: var(--muted);
    font-size: 15px;
  }
  dialog .part p {
    margin: 0;
    font-size: 18px;
    text-align: start;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  dialog .top .say {
    background: #fff;
    color: var(--dark);
  }
  .part ha-markdown {
    --markdown-link-color: var(--ink);
    display: block;
    font-size: 18px;
    text-align: start;
    overflow-wrap: anywhere;
  }
  .text .again {
    color: var(--red);
    font-weight: 700;
  }
  .sort {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 7px;
  }
  .sort .tag {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 3px;
    font-weight: 700;
  }
  .sort .tag ha-icon {
    font-size: 17px;
  }
  .tile .sort {
    justify-content: center;
    font-size: 13px;
  }
  .tile .sort .tag {
    flex: 0 1 auto;
    line-height: 1.15;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 10px;
  }
  dialog .sort {
    margin: -4px 0 12px;
    font-size: 16px;
  }
  .sort em {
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
    margin-top: 4px;
    border: 2px dashed var(--muted);
    border-radius: 10px;
  }
  .add > button:first-child {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 54px;
    padding: 4px 8px;
    font-weight: 700;
  }
  .add > button:first-child ha-icon {
    font-size: 22px;
  }
  .add .say {
    margin-right: 8px;
  }
  .empty-shop {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .none {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 24px 10px;
    font-size: 26px;
    text-align: center;
  }
  .none > ha-icon {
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
  .big .text:not(:has(small, .about)) {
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
  .goals {
    display: grid;
    gap: 10px;
    margin-bottom: 4px;
    padding: 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--yellow) 24%, var(--paper));
    box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yellow) 75%, transparent);
  }
  .goals h3 {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0;
    font-size: 19px;
  }
  .goal {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .goal .icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: var(--task);
    color: #fff;
    font-size: 28px;
  }
  .goal .text {
    flex: 1;
    padding: 0;
    overflow-wrap: anywhere;
  }
  .goal small {
    color: var(--ink);
  }
  .goal .about:not(.loud) {
    box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ink) 35%, transparent);
  }
  .goal > .amount {
    font-size: 20px;
  }
  .hint {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .hint p {
    flex: 1;
    margin: 0;
    white-space: pre-line;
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
  .line small:not(.sort) {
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
    /* Browsers let everyone select what is in a dialog. */
    cursor: default;
    user-select: none;
    -webkit-user-select: none;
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
  /* What can be bought shines, the rest stands back. */
  .offer:not(.off) {
    box-shadow:
      0 0 0 3px var(--yellow),
      0 4px 10px #0003;
  }
  .offer.off {
    background: color-mix(in srgb, var(--paper) 50%, transparent);
  }
  .offer.off > :is(b, small) {
    color: var(--muted);
  }
  .offer.off .picture {
    background: color-mix(in srgb, var(--muted) 35%, var(--body));
  }
  .offer.off .picture > ha-icon {
    opacity: 0.55;
  }
  .offer .take {
    min-height: 48px;
    margin-top: auto;
    font-size: 19px;
  }
  .offer .take:enabled {
    background: var(--yellow);
    color: var(--dark);
  }
  .offer .take:enabled .amount {
    color: inherit;
  }
  .offer .take:disabled,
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
  .picture kinderarbeit-photo {
    position: absolute;
    inset: 0;
    display: grid;
    /* Otherwise the row grows with the photo. */
    grid-template: 100% / 100%;
    place-items: center;
    /* Photos are often upright, and what matters may be at the edge. */
    object-fit: contain;
  }
  .picture:has(kinderarbeit-photo) {
    height: 240px;
  }
  figure {
    margin: 0;
  }
  figcaption {
    margin-bottom: 6px;
    font-weight: 700;
  }
  figure kinderarbeit-photo {
    height: 180px;
    border-radius: 14px;
    background: var(--paper);
    object-fit: contain;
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
  .camera .status {
    --bar: #c4322a;
    padding: 14px 18px;
  }
  .camera .status span {
    display: block;
    padding: 0;
    font-size: 17px;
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
  .steps button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .steps span.amount {
    justify-content: center;
    min-width: 2.4em;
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
    .endless i {
      animation: pass 3s linear infinite alternate !important;
    }
  }
`;var X=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,Oe=class{constructor(n){this._host=n;n.addController(this)}_elements(){return[...this._host.renderRoot?.querySelectorAll("[data-id]")??[]]}hostUpdate(){this._before=new Map(this._elements().map(n=>[n.dataset.id,n.getBoundingClientRect()]))}hostUpdated(){let n=this._before;if(!(!n?.size||X()))for(let e of this._elements()){let t=n.get(e.dataset.id);if(!t){e.animate([{scale:.6,opacity:0},{scale:1,opacity:1}],{duration:320,easing:"cubic-bezier(.3,1.6,.5,1)"});continue}let i=e.getBoundingClientRect(),s=t.left-i.left,a=t.top-i.top;Math.abs(s)+Math.abs(a)<1||e.animate([{translate:`${s}px ${a}px`},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.3,1.4,.5,1)"})}}};var ft=["#f7c325","#ff7b6e","#f7f1e3","#5b95f5","#4fbf80"],ai=["#f7c325","#ffe07a","#ffffff"],ri="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",qi="M13.16,12.74L14,14H12.5C12.35,16.71 12,19.41 11.5,22.08L10.5,21.92C11,19.3 11.34,16.66 11.5,14H10L10.84,12.74C8.64,11.79 7,8.36 7,6A5,5 0 0,1 12,1A5,5 0 0,1 17,6C17,8.36 15.36,11.79 13.16,12.74Z",E=(o,n)=>o+Math.random()*(n-o),je=(o,n)=>o[n%o.length],Be=(o,n)=>Array.from({length:o},(e,t)=>n(t)),di=(o,n)=>({x:o,y:n,dx:E(-7.5,7.5),dy:E(-19,-3),gravity:.5,life:95,turn:E(0,6),spin:.14});function li(o,n,e,t,i){let s=new Path2D(t);return Be(e,a=>({...di(o,n),shape:s,size:E(.8,1.8),color:je(i,a)}))}function Ki(){return[0,1,2,3].flatMap(o=>{let n=innerWidth*E(.15,.85),e=innerHeight*E(.12,.5);return Be(44,t=>{let i=t/44*2*Math.PI,s=E(3,7);return{x:n,y:e,dx:Math.cos(i)*s,dy:Math.sin(i)*s,gravity:.06,drag:.96,life:62,delay:o*13,shape:"spark",color:je(ft,o)}})})}function Ui(){let o=new Path2D(qi);return Be(16,n=>({x:innerWidth*Math.random(),y:innerHeight+E(40,260),dx:E(-.6,.6),dy:E(-10,-6),life:190,shape:o,size:E(2.2,3.6),color:je(ft,n)}))}function Wi(o,n,e,t){switch(o){case"none":return[];case"stars":return li(n,e,45,ri,ai);case"currency":return li(n,e,30,t??ri,ai.slice(0,1));case"fireworks":return Ki();case"balloons":return Ui();default:return Be(90,i=>({...di(n,e),color:je(ft,i)}))}}function Gi(o,n){let{shape:e,size:t=1}=n;o.save(),o.translate(n.x,n.y),o.rotate(n.turn??0),o.globalAlpha=Math.min(1,n.life/25),o.fillStyle=n.color,e==="spark"?(o.beginPath(),o.arc(0,0,3.4,0,2*Math.PI),o.fill()):e?(o.scale(t,t),o.translate(-12,-12),o.fill(e)):o.fillRect(-6,-3.5,12,7),o.restore()}function Le(o,n,e){if(X())return;let t=n.getBoundingClientRect(),i=Wi(o,t.x+t.width/2,t.y+t.height/2,e);if(!i.length)return;let s=document.createElement("canvas");s.width=innerWidth,s.height=innerHeight,s.style.cssText="position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999",s.popover="manual",document.body.append(s),s.showPopover?.();let a=s.getContext("2d"),r,d=c=>{let p=Math.min((c-(r??c))/16.7,3);r=c,a.clearRect(0,0,s.width,s.height);for(let u of i){if(u.delay&&u.delay>0){u.delay-=p;continue}let g=(u.drag??1)**p;u.life-=p,u.dx*=g,u.dy=u.dy*g+(u.gravity??0)*p,u.x+=u.dx*p,u.y+=u.dy*p,u.turn=(u.turn??0)+(u.spin??0)*p,u.life>0&&Gi(a,u)}i=i.filter(u=>u.life>0),i.length?requestAnimationFrame(d):s.remove()};requestAnimationFrame(d)}var Yi=[["Grandstander","800","grandstander-latin-800-normal"],["Rubik","500","rubik-latin-500-normal"],["Rubik","700","rubik-latin-700-normal"]],ci=!1;function hi(){if(!ci){ci=!0;for(let[o,n,e]of Yi){let t=new URL(`fonts/${e}.woff2`,import.meta.url).href;document.fonts.add(new FontFace(`Kinderarbeit ${o}`,`url("${t}")`,{weight:n,display:"swap"}))}}}var bt=["#10645f","#24479f","#8a3b1f","#6a2f7d","#7a2741","#3d5a1e"];function N(o,n){let e=0;for(let t of o)e=e*31+t.codePointAt(0)>>>0;return n[e%n.length]}function O(o){return o.color||N(o.id,bt)}function Ne(o){return[...o][0]?.toUpperCase()}function ce({language:o,config:n},e,t){return new Date(e).toLocaleString(o,{...t,timeZone:n.time_zone})}function he(o,n,e){let t={day:"numeric",month:"numeric",year:"numeric"};return ce(o,n,t)===ce(o,e,t)}function pe(o,n,e){let t=Date.now();return he(o,e,new Date(t))?n("today"):he(o,e,new Date(t-864e5))?n("yesterday"):ce(o,e,{weekday:"long",day:"numeric",month:"long"})}function ue(o,n){return ce(o,n,{hour:"numeric",minute:"2-digit"})}function H(o,n){let e=ue(o,n);return he(o,n,new Date)?e:`${ce(o,n,{day:"numeric",month:"numeric"})} ${e}`}function C(o){return o<0?`−${-o}`:String(o)}function j(o){return o>0?`+${o}`:C(o)}function $(o,{name:n,singular:e},t=C){return`${t(o)} ${Math.abs(o)===1?e:n}`}function vt(o,n){customElements.get(o.type)||(customElements.define(o.type,n),(window.customCards??=[]).push(o))}function He(o){return Object.values(o.devices??{}).filter(n=>!!n?.identifiers.some(([e,t])=>e==="kinderarbeit"&&t!==n.primary_config_entry))}async function pi(){if(customElements.get("ha-icon-picker")&&customElements.get("ha-form"))return;await(await(await window.loadCardHelpers?.())?.createCardElement({type:"button"}))?.constructor?.getConfigElement?.()}function F(o){return o&&typeof o=="object"&&"message"in o?String(o.message):String(o)}async function Fe(o,n){let{translation_domain:e,translation_key:t,translation_placeholders:i}=n??{};if(e&&t&&o.loadBackendTranslation){let a=(await o.loadBackendTranslation("exceptions",e).catch(()=>{}))?.(`component.${e}.exceptions.${t}.message`,i);if(a)return a}return F(n)}function Ie(){let{style:o}=document.documentElement,n=o.overflow;return o.overflow="hidden",()=>{o.overflow=n}}function A(o,n){o.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:n},bubbles:!0,composed:!0}))}function Ve(o){return o.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("path")?.getAttribute("d")??void 0}var Zi={tasks:"Tasks",today:"Today",lately:"Lately",must:"Must do",until:"until {time}",minutes_left:"Only {n} minutes left",minutes_unit:"min",card_cooldown:"Waiting time before handing in (optional)",card_cooldown_help:"Applies after “I did something else”, and when a task came back to be improved. Empty: no waiting.",wait_minutes:"You can hand it in in {n} minutes",wait_minute:"You can hand it in in a minute",more_info:"Info",about_why:"Why?",why_again:"Do it once more, because",why_not:"Not accepted, because",what_to_do:"What to do",got_it:"Got it",feedback:"Answer",minute_left:"Hardly any time left",from:"from {time}",first:"First: {titles}",missed:"Missed",again:"Once more",you_propose:"you propose",board:"Notice board",take:"I'll do it",time_left:"{time} to do it",hours:"{n} h",minutes:"{n} min",give_back:"Give back",locked:"Not now",all_done:"All done!",add:"I did something else",what_did_you_do:"What did you do?",details:"Tell us more",example_request:"e.g. helped grandma",example_task:"e.g. maths, page 14",hand_in:"Hand in",done:"Done",close:"Close",more:"more",less:"less",read_aloud:"Read aloud: {title}",waiting:"waiting for your parents",rejected:"not accepted",taken_back:"taken back",try_again:"try again",given_back:"given back to the child",refused:"finally rejected",bonus:"Bonus",deduction:"Deduction",total:"Total of the day",nothing_yet:"Nothing has happened yet",loading:"Loading …",choose_child:"Choose a child in the settings of this card.",child_gone:"This child is no longer available.",not_allowed:"You can't see this. Link your user to a child, or have it added as a parent in the options of Kinderarbeit.",no_voice:"The chosen voice isn't available.",voice_failed:"Reading aloud doesn't work right now.",card_child:"Child",card_child_help:"Not needed on a child's own device: they see themselves.",card_big_icons:"Big icons",card_tts:"Voice (optional)",card_tts_help:"With a voice, everything gets a button that reads it aloud.",parents:"Parents",nothing_to_do:"Nothing waits for you",approve:"Approve",approve_all:"Approve all {n}",reject:"Reject",points_missing:"Please set the points first.",by_deadline:"handed in automatically",suggested:"suggests {n}",original_points:"instead of {n}",children:"Children",no_children_yet:"No children yet.",no_tasks:"Nothing to do today",points:"Points",new_task:"New task",log:"Activity",show_more:"Show more",yesterday:"Yesterday",give:"Give",take_away:"Take away",reason:"Reason (optional)",example_reason:"e.g. set the table without being asked",book:"Book",points_for:"{points} for {name}",task_for:"New task",whom:"For whom?",from_template:"From a template",title:"What is to be done?",create:"Create",created:"Created: {titles}",reject_title:"Not yet: {title}",give_back_to_child:"Give back to child",back_to_child:"Do it again",no_second_try:"Reject for good",reject_final_title:"Reject: {title}",deadline_needed:"New deadline (the old one has passed)",kind_mandatory:"Must",kind_pool:"Board",kind_extra:"Extra",by:"by {name}",automation:"Automation",time:"Automatic",someone:"Unknown user",rework:"Change it",rework_why:"What should be different? (optional)",say_more:"Please tell us more",too_many:"That's too many points",goes_without_saying:"That goes without saying",not_agreed:"That wasn't agreed",not_done:"Not done",too_long:"Took too long",final_hint:"There is no second try. The task counts as missed.",reject_why:"What is missing? (optional)",again_until:"New deadline (optional)",revoke:"Take back approval",not_good:"Not quite done yet",do_again:"Please do it again",tick_off:"Tick off as done",delete:"Delete",assign:"Give to",reopen:"Open again",waits_automation:"Waiting for automation",deleted:"Deleted: {title}",icon:"Icon",templates:"Templates",add_child:"Add child",tags:"Tags",new_tag:"New tag",add_tag:"Add tag",untagged:"Without tag",filter_tags:"Show only",settings:"Settings",edit_child:"Edit {name}",use_template:"Create a task from it",template_hint:"Patterns for tasks that come back again and again. Children see nothing of them until you or an automation make a task of one.",rewards_hint:"What children can buy with their points. They open the shop by tapping on their balance.",currency_name:"Name of the points",currency_singular:"Singular (optional)",currency_singular_hint:"For “1 coin” if the name is “coins”.",set_parents:"Who are parents?",set_parents_hint:"They may do everything here, including these settings. Home Assistant admins always may.",set_parents_none:"There are no users without admin rights that could be added.",parents_notify:"Notify parents via",parents_notify_hint:"Everything that waits for you goes there.",parents_missed:"Report missed mandatory tasks",help_parents_missed:"You learn what a child didn’t manage by the deadline, too.",parents_pool:"Report what expired on the notice board",help_parents_pool:"You learn when the time of a task on the notice board is up and nobody did it.",set_reminder:"Reminder, minutes before the deadline",set_reminder_hint:"0 turns it off.",set_pool_limit:"Tasks from the notice board at the same time",set_pool_limit_hint:"How many a child may have.",set_photo_days:"Delete photos after days",set_photo_days_hint:"Counted from your decision.",add_template:"New template",save:"Save",name:"Name",person:"User in Home Assistant",nobody:"None",person_hint:"Needed for the child to use its card on its own device. Only persons with a login are listed.",picture:"Picture",choose_photo:"Choose photo",from_person:"From the person",remove:"Remove",photo_failed:"This picture can't be used.",color:"Color",own_color:"Own color",sound:"Sound",confetti:"Confetti",sound_cannon:"Confetti cannon",sound_fanfare:"Fanfare",sound_level_up:"Level up",sound_cash_register:"Cash register",sound_applause:"Applause",sound_magic:"Magic wand",sound_chime:"Chime",sound_none:"Only the stamp",confetti_paper:"Paper",confetti_stars:"Stars",confetti_currency:"Your currency",confetti_fireworks:"Fireworks",confetti_balloons:"Balloons",confetti_none:"None",ledger:"All bookings",ledger_of:"{points} of {name}",balance_now:"Balance",booking_reversal:"Taken back",booking_penalty:"Missed",booking_carry_over:"Older bookings",booking_manual:"Bonus",booking_task:"Task",booking_request:"Extra",who_decides:"Points",fixed:"Fixed",proposal:"Suggestion",start_points:"Starting value",start_points_hint:"The child can change it. 0: nothing is given.",starts_at:"starting at {points}",max_points:"At most (optional)",from_time:"From (optional)",until_time:"Until (optional)",penalty:"Deduction if missed",markdown_hint:"Formatting: **bold**, - list, [link](https://…)",description:"Description (optional)",after:"Only after",on_deadline:"When the time is up",deadline_miss:"Missed",deadline_submit:"Hand in for approval",claim_timeout:"Minutes once taken",no_limit:"No limit",key:"Key for automations",delete_title:"Delete {title}?",delete_child:"All tasks and points of {name} will be gone. This can't be undone.",delete_template:"Tasks that were already created stay. Automations that use this template will fail.",mandatory:"Mandatory task",notify_child:"Notify child",help_notify_child:`Off: the task appears without a message.
Reminders before the deadline still come.`,help_for:"Help: {label}",help_mandatory:`If it isn't done by its time, or you reject it for good, it is missed and the deduction is booked.
Without a time it is never missed: it stays open until it's done.`,help_from:"Before that, the child sees the task but can't tick it off yet.",help_until:`The child is reminded shortly before. After that, the task can't be done anymore. Choose below what happens then. If it needs a photo, it is always missed.
Without a time it stays open until it's done.`,notify:"Notifications through",no_notifications:"No notifications",notice_new_task:"New task",notice_unlocked:"Can be done now",notice_missed:"Missed",notice_reminder:"Reminder before the deadline",notice_feedback:"Feedback from parents",notice_pool:"Notice board",why:"Reason",choose_target:"Choose who should do it.",cancel:"Cancel",shop:"Shop",back:"Back",buy:"Buy",buy_for:"Buy {title}",missing_points:"{n} to go",left_after:"Then you have {n} left.",parents_agree:"Your parents have to agree first.",bought_done:"It's yours!",bought_open:"Ask your parents for it.",bought_pending:"Now your parents have to agree.",great:"Great!",your_purchases:"Not there yet",to_redeem:"still to come",purchase:"Bought",refunded:"Refunded",empty_shop:"Nothing to buy right now",wants_to_buy:"wants to buy this",bought_this:"bought, please hand it over",script_failed:"The script failed. Hand it over yourself or refund it.",redeemed:"Redeemed",refund:"Refund",refund_title:"Refund: {title}",refund_hint:"{name} gets {n} back.",rewards:"Shop",add_reward:"New reward",reward_name:"What can be bought?",price:"Price",for_whom:"For whom?",paused:"For nobody right now",script:"Script",no_script:"None, parents tick it off",filled_in:"Filled in with the purchase if left empty.",required:"This is needed.",reward_approval:"Needs approval",max_quantity:"At most at once",help_max_quantity:`More than one: the child chooses how many to buy at once. That suits small things, like 15 minutes on the tablet.
The script starts only once and gets the number as {{ quantity }}. It has to use it, or else the child gets just one.`,times:"times",how_many:"How many: {n}",help_reward_approval:`On: a parent has to agree first. The points are taken right away and come back if you refuse.
Off: the child gets it right away.`,help_script:`Home Assistant starts it with the purchase, for example to unlock the tablet. If it fails, the purchase shows up in the parents’ card.
Without a script, the purchase waits there until you tick it off.
If the script has fields, you can fill them in here. Text can contain {{ child }}, {{ price }}, {{ quantity }} or {{ reward }}.`,delete_reward:"What was already bought stays.",booking_purchase:"Bought",booking_refund:"Refunded",duties:"Must: {done} of {total}",voluntary:"By choice: {done} of {total}",photo:"Only with a photo",help_photo:"The child has to take a photo to hand this in. You see it when you approve.",reference:"Example",help_reference:"A picture of what it looks like when it is done. An AI that checks photos compares with it. All users of Home Assistant can see it under Media.",show_reference:"Show it to the child",help_show_reference:"The child sees the picture in its card, and when handing in.",should_look:"This is how it should look",still_loading:"The picture is still being uploaded.",with_photo:"with a photo",take_photo:"Take a photo",retake_photo:"Take another photo",photo_unsent:"The photo could not be sent. Please try again.",see_photo:"See the photo",photo_of:"Photo: {title}",info:"Goal of the day",goals:"Goals of the day",parents_judge:"parents decide",help_info:"Something to keep in mind all day. The child can’t tick it off. Choose what happens when the time is up: it is handed in, or it is missed.",info_time:"Until (needed)",who_approves:"Who approves it?",approval_parent:"Parents",approval_automatic:"Automation",approval_none:"Nobody",help_who_approves:`Parents: you get asked.
Automation: a script checks it, for example with an AI or by where the child is. If it isn’t sure, you decide. You can always decide yourselves in the parents’ card.
Nobody: points are booked right away.`,help_check_script:`Home Assistant starts it when the task is handed in, with everything there is to know: {{ submission.task.title }}, {{ submission.child.name }}, {{ submission.photo_media }} and more. If the script has fields, you can fill them in here, so one script fits many tasks.
It answers with result (approved, rejected or unsure) and reason.
Without a script, an automation of yours has to decide. Its trigger is “Something was handed in”.`,own_automation:"None, my own automation decides",max_rejections:"Attempts",max_rejections_hint:"After that many rejections, you decide.",refused_before:"already rejected: {n}",photo_preparing:"One moment …",photo_sending:"Sending: {n} %",photo_loading:"Loading the picture …",after_handed_in:"once handed in",after_approved:"once approved",help_after:`Once handed in: goes on right away, good for routines.
Once approved: the child waits until somebody decided. If the time runs out meanwhile, the task is missed.
If the first task is rejected later, what was already done stays done.`,board_times_hint:"On the board only these times count. From, until and the order don’t.",help_board_times:`On the board: after that the task disappears.
Once taken: that long a child has, with a reminder before. Then it is back on the board for the others, or gone if its time there is up. Nobody loses points for that.`,pool_time:"Minutes on the board",photo_hint:"How to take the photo (optional)",example_photo_hint:"From the door, the whole room",help_photo_hint:"The child sees this before taking the photo. A script that checks it gets it, too.",comment:"Comment",key_update:"If an automation uses this template again while its task is still open, that task gets the values of today instead of a second one. For mornings and evenings, make two templates.",part_duty:"Mandatory",part_times:"Times and order",part_approval:"Approval",part_photo:"Photo",yes:"Yes",no:"No",none:"None",or_else:"or else {points}",up_to:"{points} at most",any_time:"Any time",hangs:"{time} on the board",needed:"Needed",not_needed:"Not needed",with_hint:"with instructions",with_reference:"with an example"},Ji={tasks:"Aufgaben",today:"Heute",lately:"Zuletzt",must:"Muss",until:"bis {time}",minutes_left:"Nur noch {n} Minuten",minutes_unit:"Min.",card_cooldown:"Wartezeit vor dem Einreichen (optional)",card_cooldown_help:"Gilt nach „Ich hab noch was gemacht“ und wenn eine Aufgabe zum Nachbessern zurückkommt. Leer: keine Wartezeit.",wait_minutes:"Abgeben geht in {n} Minuten",wait_minute:"Abgeben geht in einer Minute",more_info:"Info",about_why:"Warum?",why_again:"Nochmal, weil",why_not:"Nicht angenommen, weil",what_to_do:"Darum geht es",got_it:"Alles klar",feedback:"Rückmeldung",minute_left:"Die Zeit ist fast um",from:"ab {time}",first:"Erst: {titles}",missed:"Verpasst",again:"Nochmal",you_propose:"du schlägst vor",board:"Schwarzes Brett",take:"Mach ich",time_left:"{time} Zeit",hours:"{n} Std.",minutes:"{n} Min.",give_back:"Zurückgeben",locked:"Geht gerade nicht",all_done:"Feierabend!",add:"Ich hab noch was gemacht",what_did_you_do:"Was hast du gemacht?",details:"Erzähl mal",example_request:"z. B. Oma geholfen",example_task:"z. B. Mathe Seite 14",hand_in:"Einreichen",done:"Fertig",close:"Schließen",more:"mehr",less:"weniger",read_aloud:"Vorlesen: {title}",waiting:"wartet auf deine Eltern",rejected:"nicht angenommen",taken_back:"zurückgenommen",try_again:"nochmal versuchen",given_back:"zurück ans Kind",refused:"endgültig abgelehnt",bonus:"Bonus",deduction:"Abzug",total:"Tagessumme",nothing_yet:"Noch nichts passiert",loading:"Lädt …",choose_child:"Wähle in den Einstellungen der Karte ein Kind aus.",child_gone:"Dieses Kind ist nicht mehr verfügbar.",not_allowed:"Das kannst du nicht sehen. Verknüpfe deinen Benutzer mit einem Kind oder trage ihn in den Optionen von Kinderarbeit als Elternteil ein.",no_voice:"Die gewählte Stimme ist nicht verfügbar.",voice_failed:"Vorlesen klappt gerade nicht.",card_child:"Kind",card_child_help:"Auf dem Gerät des Kindes nicht nötig: Es sieht sich selbst.",card_big_icons:"Große Symbole",card_tts:"Stimme (optional)",card_tts_help:"Mit einer Stimme bekommt alles einen Knopf zum Vorlesen.",parents:"Eltern",nothing_to_do:"Nichts wartet auf dich",approve:"Genehmigen",approve_all:"Alle {n} genehmigen",reject:"Ablehnen",points_missing:"Bitte erst die Punkte festlegen.",by_deadline:"automatisch eingereicht",suggested:"schlägt {n} vor",original_points:"statt {n}",children:"Kinder",no_children_yet:"Noch keine Kinder.",no_tasks:"Heute nichts zu tun",points:"Punkte",new_task:"Neue Aufgabe",log:"Aktivität",show_more:"Mehr anzeigen",yesterday:"Gestern",give:"Geben",take_away:"Abziehen",reason:"Grund (optional)",example_reason:"z. B. ungefragt den Tisch gedeckt",book:"Buchen",points_for:"{points} für {name}",task_for:"Neue Aufgabe",whom:"Für wen?",from_template:"Aus einer Vorlage",title:"Was ist zu tun?",create:"Anlegen",created:"Angelegt: {titles}",reject_title:"Noch nicht: {title}",give_back_to_child:"Zurück ans Kind",back_to_child:"Nochmal machen",no_second_try:"Endgültig ablehnen",reject_final_title:"Ablehnen: {title}",deadline_needed:"Neue Frist (die alte ist vorbei)",kind_mandatory:"Pflicht",kind_pool:"Brett",kind_extra:"Extra",by:"von {name}",automation:"Automation",time:"Automatisch",someone:"Unbekannter Benutzer",rework:"Nachbessern",rework_why:"Was soll anders sein? (optional)",say_more:"Erzähl mal genauer",too_many:"Das sind zu viele Punkte",goes_without_saying:"Das gehört einfach dazu",not_agreed:"Das war so nicht abgemacht",not_done:"Wurde nicht gemacht",too_long:"Hat zu lange gedauert",final_hint:"Es gibt keinen zweiten Versuch. Die Aufgabe gilt dann als verpasst.",reject_why:"Was fehlt noch? (optional)",again_until:"Neue Frist (optional)",revoke:"Genehmigung zurücknehmen",not_good:"Noch nicht ganz fertig",do_again:"Bitte nochmal machen",tick_off:"Als erledigt abhaken",delete:"Löschen",assign:"Geben an",reopen:"Nochmal öffnen",waits_automation:"Wartet auf Automation",deleted:"Gelöscht: {title}",icon:"Symbol",templates:"Vorlagen",add_child:"Kind hinzufügen",tags:"Tags",new_tag:"Neues Tag",add_tag:"Tag hinzufügen",untagged:"Ohne Tag",filter_tags:"Nur anzeigen",settings:"Einstellungen",edit_child:"{name} bearbeiten",use_template:"Aufgabe daraus anlegen",template_hint:"Muster für Aufgaben, die immer wieder vorkommen. Kinder sehen davon nichts, bis ihr oder eine Automation daraus eine Aufgabe macht.",rewards_hint:"Das können Kinder mit ihren Punkten kaufen. Den Shop öffnen sie mit einem Tipp auf ihren Punktestand.",currency_name:"Name der Punkte",currency_singular:"Einzahl (optional)",currency_singular_hint:"Für „1 Münze“, wenn der Name „Münzen“ ist.",set_parents:"Wer gehört zu den Eltern?",set_parents_hint:"Sie dürfen hier alles, auch diese Einstellungen ändern. Administratoren von Home Assistant dürfen das immer.",set_parents_none:"Es gibt keine Benutzer ohne Adminrechte, die ihr dazunehmen könntet.",parents_notify:"Eltern benachrichtigen über",parents_notify_hint:"Hierhin geht alles, was auf euch wartet.",parents_missed:"Verpasste Pflichtaufgaben melden",help_parents_missed:"Ihr erfahrt auch, was ein Kind bis zur Frist nicht geschafft hat.",parents_pool:"Abgelaufenes vom Schwarzen Brett melden",help_parents_pool:"Ihr erfahrt, wenn die Zeit einer Aufgabe am Schwarzen Brett um ist und niemand sie erledigt hat.",set_reminder:"Erinnerung, Minuten vor der Frist",set_reminder_hint:"0 schaltet sie ab.",set_pool_limit:"Aufgaben vom Schwarzen Brett gleichzeitig",set_pool_limit_hint:"So viele darf ein Kind auf einmal haben.",set_photo_days:"Fotos löschen nach Tagen",set_photo_days_hint:"Gezählt ab eurer Entscheidung.",add_template:"Neue Vorlage",save:"Speichern",name:"Name",person:"Benutzer in Home Assistant",nobody:"Keine",person_hint:"Nötig, damit das Kind seine Karte am eigenen Gerät nutzen kann. Hier stehen nur Personen mit Benutzerkonto.",picture:"Bild",choose_photo:"Foto wählen",from_person:"Von der Person",remove:"Entfernen",photo_failed:"Dieses Bild lässt sich nicht verwenden.",color:"Farbe",own_color:"Eigene Farbe",sound:"Klang",confetti:"Konfetti",sound_cannon:"Konfettikanone",sound_fanfare:"Fanfare",sound_level_up:"Level geschafft",sound_cash_register:"Kasse",sound_applause:"Applaus",sound_magic:"Zauberstab",sound_chime:"Glöckchen",sound_none:"Nur der Stempel",confetti_paper:"Papierschnipsel",confetti_stars:"Sterne",confetti_currency:"Eure Währung",confetti_fireworks:"Feuerwerk",confetti_balloons:"Luftballons",confetti_none:"Keins",ledger:"Alle Buchungen",ledger_of:"{points} von {name}",balance_now:"Stand",booking_reversal:"Zurückgenommen",booking_penalty:"Verpasst",booking_carry_over:"Ältere Buchungen",booking_manual:"Bonus",booking_task:"Aufgabe",booking_request:"Extra",who_decides:"Punkte",fixed:"Fest",proposal:"Vorschlag",start_points:"Startwert",start_points_hint:"Das Kind kann ihn beim Abgeben ändern. 0: kein Startwert.",starts_at:"Start {points}",max_points:"Höchstens (optional)",from_time:"Ab (optional)",until_time:"Bis (optional)",penalty:"Abzug, wenn verpasst",markdown_hint:"Formatieren: **fett**, - Liste, [Link](https://…)",description:"Beschreibung (optional)",after:"Erst nach",on_deadline:"Wenn die Zeit um ist",deadline_miss:"Verpasst",deadline_submit:"In die Freigabe",claim_timeout:"Minuten nach dem Schnappen",no_limit:"Unbegrenzt",key:"Schlüssel für Automationen",delete_title:"{title} löschen?",delete_child:"Alle Aufgaben und Punkte von {name} sind dann weg. Das lässt sich nicht rückgängig machen.",delete_template:"Schon angelegte Aufgaben bleiben. Automationen mit dieser Vorlage schlagen dann fehl.",mandatory:"Pflichtaufgabe",notify_child:"Kind benachrichtigen",help_notify_child:`Aus: Die Aufgabe erscheint ohne Nachricht.
Erinnerungen vor der Frist kommen trotzdem.`,help_for:"Hilfe: {label}",help_mandatory:`Wird sie bis zur Frist nicht erledigt oder lehnt ihr sie endgültig ab, gilt sie als verpasst und der Abzug wird gebucht.
Ohne Frist wird sie nie verpasst: Sie bleibt offen, bis sie erledigt ist.`,help_from:"Vorher sieht das Kind die Aufgabe schon, kann sie aber noch nicht abhaken.",help_until:`Kurz vorher wird das Kind erinnert. Danach geht die Aufgabe nicht mehr. Was dann passiert, wählst du darunter. Mit Foto gilt sie immer als verpasst.
Ohne Uhrzeit bleibt sie offen, bis sie erledigt ist.`,notify:"Benachrichtigungen über",no_notifications:"Keine Benachrichtigungen",notice_new_task:"Neue Aufgabe",notice_unlocked:"Jetzt machbar",notice_missed:"Verpasst",notice_reminder:"Erinnerung vor Fristende",notice_feedback:"Rückmeldung der Eltern",notice_pool:"Schwarzes Brett",why:"Grund",choose_target:"Wähle aus, wer das machen soll.",cancel:"Abbrechen",shop:"Shop",back:"Zurück",buy:"Kaufen",buy_for:"{title} kaufen",missing_points:"noch {n}",left_after:"Danach hast du noch {n}.",parents_agree:"Deine Eltern müssen erst zustimmen.",bought_done:"Gehört dir!",bought_open:"Sag deinen Eltern Bescheid.",bought_pending:"Jetzt müssen deine Eltern noch zustimmen.",great:"Super!",your_purchases:"Schon gekauft",to_redeem:"kommt noch",purchase:"Gekauft",refunded:"Erstattet",empty_shop:"Gerade gibt es nichts zu kaufen",wants_to_buy:"möchte das kaufen",bought_this:"gekauft, bitte einlösen",script_failed:"Das Skript ist fehlgeschlagen. Löst es selbst ein oder erstattet es.",redeemed:"Eingelöst",refund:"Erstatten",refund_title:"Erstatten: {title}",refund_hint:"{name} bekommt {n} zurück.",rewards:"Shop",add_reward:"Neue Belohnung",reward_name:"Was gibt es?",price:"Preis",for_whom:"Für wen?",paused:"Gerade für niemanden",script:"Skript",no_script:"Keins, Eltern haken ab",filled_in:"Leer wird es beim Kauf automatisch gefüllt.",required:"Das wird gebraucht.",reward_approval:"Erfordert Freigabe",max_quantity:"Höchstens auf einmal",help_max_quantity:`Mehr als 1: Das Kind wählt beim Kauf, wie viele es nimmt. Das passt für kleine Einheiten wie 15 Minuten Tablet.
Das Skript startet nur einmal und bekommt die Anzahl als {{ quantity }}. Es muss sie auch nutzen, sonst bekommt das Kind nur eine Einheit.`,times:"mal",how_many:"Anzahl: {n}",help_reward_approval:`An: Ihr müsst erst zustimmen. Die Punkte sind sofort weg und kommen zurück, wenn ihr ablehnt.
Aus: Das Kind bekommt die Belohnung sofort.`,help_script:`Home Assistant startet es beim Kauf, zum Beispiel um das Tablet freizuschalten. Schlägt es fehl, steht der Kauf in der Elternkarte.
Ohne Skript steht er dort, bis ihr ihn abhakt.
Hat das Skript Felder, könnt ihr sie hier ausfüllen. In Texten gehen auch {{ child }}, {{ price }}, {{ quantity }} und {{ reward }}.`,delete_reward:"Schon Gekauftes bleibt.",booking_purchase:"Gekauft",booking_refund:"Erstattet",duties:"Pflicht: {done} von {total}",voluntary:"Freiwillig: {done} von {total}",photo:"Nur mit Foto",help_photo:"Das Kind kann nur mit einem Foto abgeben. Ihr seht es bei der Freigabe.",reference:"Vorbild",help_reference:"Ein Bild, wie es fertig aussieht. Prüft eine KI die Fotos, vergleicht sie damit. Alle Benutzer von Home Assistant können es unter Medien sehen.",show_reference:"Dem Kind zeigen",help_show_reference:"Das Kind sieht das Bild in seiner Karte und beim Abgeben.",should_look:"So soll es aussehen",still_loading:"Das Bild wird noch hochgeladen.",with_photo:"mit Foto",take_photo:"Foto machen",retake_photo:"Neues Foto",photo_unsent:"Das Foto kam nicht an. Bitte nochmal versuchen.",see_photo:"Siehe Foto",photo_of:"Foto: {title}",info:"Tagesziel",goals:"Tagesziele",parents_judge:"Eltern entscheiden",help_info:"Etwas, woran das Kind den ganzen Tag denken soll. Es kann das nicht selbst abhaken. Wähle, was zur Frist passiert: Sie geht in die Freigabe oder gilt als verpasst.",info_time:"Bis (nötig)",who_approves:"Wer gibt frei?",approval_parent:"Eltern",approval_automatic:"Automatisierung",approval_none:"Niemand",help_who_approves:`Eltern: Ihr werdet gefragt.
Automatisierung: Ein Skript prüft, zum Beispiel mit einer KI oder am Standort. Ist es unsicher, entscheidet ihr. In der Elternkarte könnt ihr immer selbst entscheiden.
Niemand: Punkte gibt es sofort.`,help_check_script:`Home Assistant startet es beim Einreichen und gibt alles mit, was es zu wissen gibt: {{ submission.task.title }}, {{ submission.child.name }}, {{ submission.photo_media }} und mehr. Hat das Skript Felder, füllst du sie hier aus. So passt ein Skript für viele Aufgaben.
Es antwortet mit result (approved, rejected oder unsure) und reason.
Ohne Skript muss eine eigene Automation entscheiden. Ihr Auslöser heißt „Etwas wurde eingereicht“.`,own_automation:"Keins, eigene Automation entscheidet",max_rejections:"Versuche",max_rejections_hint:"Nach so vielen Ablehnungen entscheidet ihr.",refused_before:"schon {n}-mal abgelehnt",photo_preparing:"Einen Moment …",photo_sending:"Wird gesendet: {n} %",photo_loading:"Bild wird geladen …",after_handed_in:"sobald eingereicht",after_approved:"sobald genehmigt",help_after:`Sobald eingereicht: Es geht gleich weiter, gut für Routinen.
Sobald genehmigt: Das Kind wartet, bis jemand entschieden hat. Läuft dabei die Frist ab, gilt die Aufgabe als verpasst.
Wird die erste später abgelehnt, bleibt schon Erledigtes erledigt.`,board_times_hint:"Am Brett zählen nur diese Zeiten. „Ab“, „Bis“ und „Erst nach“ gelten nicht.",help_board_times:`Am Brett: Danach verschwindet die Aufgabe.
Nach dem Schnappen: So lange hat das Kind, es wird vorher erinnert. Danach hängt sie wieder am Brett für die anderen, oder sie ist weg, wenn ihre Zeit dort um ist. Abzug gibt es dafür nie.`,pool_time:"Minuten am Brett",photo_hint:"Anweisung für das Foto (optional)",example_photo_hint:"Von der Tür aus, das ganze Zimmer",help_photo_hint:"Das Kind sieht sie vor dem Foto. Ein prüfendes Skript bekommt sie auch.",comment:"Kommentar",key_update:"Legt eine Automation die Vorlage erneut an, während die Aufgabe noch offen ist, bekommt diese die heutigen Werte. Es kommt keine zweite dazu. Für morgens und abends brauchst du zwei Vorlagen.",part_duty:"Pflicht",part_times:"Zeiten und Reihenfolge",part_approval:"Freigabe",part_photo:"Foto",yes:"Ja",no:"Nein",none:"Keine",or_else:"sonst {points}",up_to:"höchstens {points}",any_time:"Jederzeit",hangs:"{time} am Brett",needed:"Nötig",not_needed:"Nicht nötig",with_hint:"mit Anweisung",with_reference:"mit Vorbild"};function I(o){let n=o.startsWith("de")?Ji:Zi;return(e,t={})=>n[e].replace(/{(\w+)}/g,(i,s)=>String(t[s]))}async function qe(){if(customElements.get("ha-markdown"))return;(await window.loadCardHelpers?.())?.createCardElement({type:"markdown",content:""}),await customElements.whenDefined("ha-markdown")}function Ke(o){return customElements.get("ha-markdown")?l`<ha-markdown breaks .content=${o}></ha-markdown>`:l`<p>${o}</p>`}function xt(o){return o.split(`
`).map(n=>n.replace(/^\s*(?:#{1,6}|>|[-*+]|\d+[.)])\s+/,"").replace(/^\[[ x]\]\s+/i,"").replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/(\*\*|__|~~|`)(.+?)\1/g,"$2").replace(/(^|[^\w*])[*_](\S(?:.*?\S)?)[*_](?!\w)/g,"$1$2").trim()).filter(n=>/[\p{L}\p{N}]/u.test(n)).map((n,e,t)=>e<t.length-1&&!/[.!?:;,]$/.test(n)?`${n}.`:n).join(" ")}var yt=new Map,ee=class{constructor(n,e,t,i){this._host=n;this._key=e;this._keep=t;this._closing=i;this._page="";this._scroll=0;this._dialogScroll=0;this._wasOpen=!1;this._given=new Map;this._scrolled=()=>{this._scroll=window.scrollY};n.addController(this)}hostConnected(){let n=this._page;this._page=location.pathname,this._heir=void 0,window.addEventListener("scroll",this._scrolled,{passive:!0});let e=this._place(),t=yt.get(e);yt.delete(e),n?(this._wasOpen||this._scroll)&&this._resume():t&&Date.now()-t.at<6e5&&this._inherit(t.keeper)}hostDisconnected(){window.removeEventListener("scroll",this._scrolled);let n=this._dialog();if(this._wasOpen=!!n?.open,location.pathname===this._page){yt.set(this._place(),{keeper:this,at:Date.now()});return}this._scroll=this._dialogScroll=0,this._wasOpen=!1;for(let e of this._closing)this._set(this._host,e,void 0)}hostUpdated(){let n=this._dialog();if(n?n.onscroll||(n.onscroll=()=>{this._host.isConnected&&(this._dialogScroll=n.scrollTop)}):this._dialogScroll=0,this._heir&&!this._host.isConnected)for(let[e,t]of this._given){let i=this._get(e);i!==t&&(this._given.set(e,i),this._set(this._heir,e,i))}}_place(){return`${this._page} ${this._host.localName} ${this._key()}`}_dialog(){return this._host.renderRoot?.querySelector("dialog")??null}_fields(){return[...this._dialog()?.querySelectorAll('textarea[name], input[name]:not([type="checkbox"], [type="radio"], [type="file"])')??[]]}_get(n){return this._host[n]}_set(n,e,t){n[e]=t}_inherit(n){for(let s of[...this._keep,...this._closing])this._set(this._host,s,n._get(s));n._heir=this._host,n._given=new Map(this._closing.map(s=>[s,n._get(s)])),this._scroll=n._scroll;let e=n._dialogScroll,t=new Map(n._fields().map(({name:s,value:a})=>[s,a])),i=[...n._dialog()?.querySelectorAll("details")??[]].map(({open:s})=>s);this._host.updateComplete.then(()=>{let s=this._dialog();s?.querySelectorAll("details").forEach((a,r)=>{a.open=!!i[r]});for(let a of this._fields())a.value=t.get(a.name)??a.value;s&&(s.scrollTop=e),this._scrollBack()})}_resume(){let n=this._dialog();if(this._wasOpen&&n&&!n.matches(":modal")){let e=this._dialogScroll;n.removeAttribute("open"),this._set(this._host,"_opened",void 0);for(let t of this._closing)this._host.requestUpdate(t,void 0);this._host.updateComplete.then(()=>{n.scrollTop=e})}this._scrollBack()}_scrollBack(){let n=this._scroll;if(!n)return;let e=60,t=new AbortController;for(let s of["pointerdown","wheel","keydown"])window.addEventListener(s,()=>t.abort(),{passive:!0,signal:t.signal});let i=()=>{t.signal.aborted||!this._host.isConnected||(Math.abs(window.scrollY-n)>1&&e-- >0?(window.scrollTo(0,n),requestAnimationFrame(i)):t.abort())};i()}};var me,wt;async function ui(){if(me??=new AudioContext,await Promise.race([me.resume(),new Promise(o=>setTimeout(o,500))]),me.state!=="running")throw new Error(`Audio ${me.state}`);return me}var $t=class{constructor(n){this._audio=n;this._now=n.currentTime,this._out=new DynamicsCompressorNode(n),this._out.connect(n.destination),this._noise=n.createBuffer(1,n.sampleRate*2,n.sampleRate);let e=this._noise.getChannelData(0);for(let t=0;t<e.length;t++)e[t]=Math.random()*2-1}_envelope(n,e,t,i){let s=this._audio.createGain();return s.gain.setValueAtTime(1e-4,n),s.gain.exponentialRampToValueAtTime(e,n+t),s.gain.exponentialRampToValueAtTime(1e-4,n+t+i),s.connect(this._out),s}tone(n,e,t,{type:i="triangle",volume:s=.3,attack:a=.01,to:r}={}){let d=this._now+e,c=this._audio.createOscillator();c.type=i,c.frequency.setValueAtTime(n,d),r&&c.frequency.exponentialRampToValueAtTime(r,d+t),c.connect(this._envelope(d,s,a,t)),c.start(d),c.stop(d+a+t+.05)}noise(n,e,{frequency:t,q:i=.8,volume:s=.5,filter:a="bandpass",to:r}){let d=this._now+n,c=new AudioBufferSourceNode(this._audio,{buffer:this._noise}),p=this._audio.createBiquadFilter();p.type=a,p.Q.value=i,p.frequency.setValueAtTime(t,d),r&&p.frequency.exponentialRampToValueAtTime(r,d+e),c.connect(p).connect(this._envelope(d,s,.002,e)),c.start(d,Math.random()),c.stop(d+e+.05)}bell(n,e,t=.7,i=.2){[1,2.76,5.4].forEach((s,a)=>this.tone(n*s,e,t/(a+1),{type:"sine",volume:i/(a*2+1)}))}brass(n,e,t){for(let i of n)this.tone(i,e,t,{type:"sawtooth",volume:.09,attack:.025}),this.tone(i*1.004,e,t,{type:"square",volume:.04,attack:.025})}claps(n,e){for(let t=0;t<n;t++){let i=Math.random()**.8*e;this.noise(i,.03+Math.random()*.03,{frequency:900+Math.random()*1300,q:1.4,volume:.5*(1-i/(e*1.2))})}}},Ue={cannon:{done:o=>{o.noise(0,.16,{frequency:900,to:200,volume:1.4,q:.5}),o.tone(260,0,.14,{type:"sine",volume:.9,to:60,attack:.002});for(let n=0;n<14;n++)o.bell(1300+Math.random()*2200,.12+n*.055+Math.random()*.03,.35,.09)},small:o=>{o.noise(0,.07,{frequency:1400,to:500,volume:.8}),[1568,2093,2637].forEach((n,e)=>o.bell(n,.06+e*.06,.3,.1))}},fanfare:{done:o=>{for(let n of[0,.15,.3])o.brass([392,523],n,.12);o.brass([523,659,784],.45,.75),o.noise(.45,.6,{frequency:7e3,filter:"highpass",volume:.12})},small:o=>{o.brass([392,523],0,.1),o.brass([523,659],.13,.3)}},level_up:{done:o=>[523,659,784,1047,784,1047,1319].forEach((n,e)=>o.tone(n,e*.075,e===6?.4:.09,{type:"square",volume:.22,attack:.004})),small:o=>[988,1319].forEach((n,e)=>o.tone(n,e*.08,e?.3:.08,{type:"square",volume:.2,attack:.004}))},cash_register:{done:o=>{o.noise(0,.05,{frequency:2500,volume:.8}),o.noise(.09,.05,{frequency:3200,volume:.7}),o.bell(1568,.17,1.1,.28),o.bell(2093,.2,1.1,.24)},small:o=>o.bell(2093,0,.6,.24)},applause:{done:o=>{o.claps(110,1.5);for(let n of[0,.12])o.tone(700,n,.35,{type:"sine",volume:.05,to:1500})},small:o=>o.claps(18,.4)},magic:{done:o=>[0,2,4,7,9,12,14,16,19,21,24].forEach((n,e)=>o.bell(784*2**(n/12),e*.05,.7,.13)),small:o=>[12,16,19,24].forEach((n,e)=>o.bell(784*2**(n/12),e*.05,.5,.12))},chime:{done:o=>[659,880,1318].forEach((n,e)=>o.tone(n,e*.09,.3)),small:o=>[880,1175].forEach((n,e)=>o.tone(n,e*.09,.3))},none:{done:()=>{},small:()=>{}}};function kt(o){ui().then(n=>o(new $t(n)),()=>{})}function te(o){kt((Ue[o]??Ue.cannon).done)}function Tt(o){kt((Ue[o]??Ue.cannon).small)}function mi(){navigator.vibrate?.(40),kt(o=>{o.tone(170,0,.16,{type:"sine",volume:.9,to:45,attack:.002}),o.noise(0,.06,{frequency:500,volume:.6})})}async function _i(o,n,e,t){let i=await ui(),{path:s}=await o.callApi("POST","tts_get_url",{engine_id:n.engine_id,language:n.language??void 0,message:e}),a=await fetch(s);if(!a.ok)throw new Error(`TTS ${a.status}`);let r=await i.decodeAudioData(await a.arrayBuffer());if(!t())return;We();let d=wt=i.createBufferSource();d.buffer=r,d.connect(i.destination),await new Promise(c=>{d.onended=()=>c(),d.start()})}function We(){wt?.stop(),wt=void 0}function Ge({connection:o},n,e,t){let i=!0,s,a,r=async()=>{clearTimeout(s);try{let c=await o.subscribeMessage(p=>i&&e(p),n,{resubscribe:!1});i?a=c:c().catch(()=>{})}catch(c){if(!i)return;let{code:p,translation_key:u}=c;p==="unauthorized"?t("not_allowed"):u==="child_required"?t("choose_child"):u==="child_not_found"?t("child_gone"):s=window.setTimeout(r,5e3)}},d=()=>{r()};return o.addEventListener("ready",d),r(),()=>{i=!1,clearTimeout(s),o.removeEventListener("ready",d),a?.().catch(()=>{})}}var Z=["#c8324a","#2f6fd6","#7a4fc0","#2f8f5b","#c9540a","#0f7f8c"];function gi(o,n){let e=({deadline:t})=>t?Date.parse(t):1/0;return e(o)-e(n)||0}var Qi=60,Xi=950,Ye="mdi:gift",fi=(o,n)=>o>1?`${o} × ${n}`:n,bi=o=>new Promise(n=>setTimeout(n,o)),Ze=class extends y{constructor(){super();this._tab="tasks";this._allDays=!1;this._busy=!1;this._t=I("en");this._refresh=()=>{document.hidden||requestAnimationFrame(()=>this.requestUpdate())};new Oe(this),new ee(this,()=>JSON.stringify(this._config),["_view","_tab","_allDays","_selected"],["_sheet","_shop","_about"])}static{this.styles=[oi,Re,ze]}static{this.properties={hass:{attribute:!1},_config:{state:!0},_view:{state:!0},_problem:{state:!0},_tab:{state:!0},_allDays:{state:!0},_selected:{state:!0},_stamped:{state:!0},_busy:{state:!0},_sheet:{state:!0},_shop:{state:!0},_about:{state:!0},_failure:{state:!0},_sent:{state:!0},_speech:{state:!0}}}static getStubConfig(e){let t=He(e)[0]?.id;return t?{device_id:t}:{}}static getConfigElement(){return document.createElement("kinderarbeit-child-card-editor")}setConfig(e){let t=this._config;this._config=e,this._unsubscribe&&(t?.device_id!==e.device_id||t?.tts_engine!==e.tts_engine)&&this._subscribe()}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),qe().catch(()=>{}),hi(),this.hass&&this._config&&this._subscribe(),document.addEventListener("visibilitychange",this._refresh)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this._refresh),this._releasePage?.(),clearTimeout(this._coolTimer),this._unsubscribe?.(),this._unsubscribe=void 0,We()}_subscribe(){this._unsubscribe?.(),this._problem=void 0;let{device_id:e,tts_engine:t}=this._config;this._unsubscribe=Ge(this.hass,{type:"kinderarbeit/subscribe_child",...e&&{device_id:e},...t&&{tts_engine:t}},i=>this._receive(i),i=>{this._problem=this._t(i)})}_receive(e){if(!e.child){this._view=this._nextView=void 0,this._problem=this._t("child_gone");return}this._problem=void 0,this._stamped?this._nextView=e:this._show(e)}_show(e){let t=this._view;this._view=e,!(t?.child.id!==e.child.id||e.balance<=t.balance)&&e.log[0]?.entries[0]?.type!=="refund"&&this.updateComplete.then(()=>{let i=this.renderRoot.querySelector(".pts");i&&(X()||i.animate([{scale:1.3},{scale:1}],{duration:400,easing:"ease-out"}),this._throwConfetti(i),Tt(e.child.sound))})}_throwConfetti(e){let t=this.renderRoot.querySelector(".pts ha-icon");Le(this._view.child.confetti,e,t?Ve(t):void 0)}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=I(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&this._config&&!this._unsubscribe&&this.isConnected&&this._subscribe(),this._sheet||this._shop||this._about){let t=this.renderRoot.querySelector("dialog");t&&t!==this._opened&&(this._opened=t,t.showModal(),this._releasePage=Ie())}else this._opened=void 0;this._wakeUp()}_coolUntil(e,t=null){let i=Number(this._config?.cooldown);if(!e||!(i>0))return;let s=Date.parse(e),a=s+i*6e4;return t&&(a=Math.min(a,(s+Date.parse(t))/2)),a>Date.now()?new Date(a).toISOString():void 0}_taskWaits(e){if(e.rejected&&!e.lock_reason&&!e.info)return this._coolUntil(e.rejected_at,e.deadline)}_extraWaits(){return this._coolUntil(this._view.last_extra)}_wakeUp(){if(clearTimeout(this._coolTimer),!this._view||!this.isConnected)return;let e=[this._extraWaits(),...this._view.tasks.map(t=>this._taskWaits(t))].filter(t=>t!==void 0).map(t=>Date.parse(t));e.length&&(this._coolTimer=setTimeout(()=>this.requestUpdate(),Math.min(...e)-Date.now()+20))}_waitText(e){let t=Math.ceil((Date.parse(e)-Date.now())/6e4);return t>1?this._t("wait_minutes",{n:t}):this._t("wait_minute")}_waitTag(e){return l`<kinderarbeit-countdown
      calm
      .until=${e}
      title=${this._waitText(e)}
    ></kinderarbeit-countdown>`}async _call(e,t,i=!1){this._failure=void 0;try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1,i)??{}}catch(s){let a=await Fe(this.hass,s);this._sheet||this._shop?this._failure=a:A(this,a);return}}async _once(e){if(!this._busy){this._busy=!0;try{await e()}finally{this._busy=!1}}}_finish(e){if(e.points_mode==="proposal"||e.photo){this._sheet={task:e,points:Math.min(e.points||3,e.max_points??9999)};return}this._once(()=>this._stamp(e))}async _stamp(e){this._stamped=e.id,mi();let t=bi(Xi),[i]=await Promise.all([this._call("submit_task",{task_id:e.id,device_id:this._view.child.device_id}),bi(150)]);if(i){let a=this.renderRoot.querySelector(".go .seal");a&&this._throwConfetti(a),te(this._view.child.sound),await t}this._stamped=void 0;let s=this._nextView;this._nextView=void 0,s&&this._show(s)}_take(e){this._once(async()=>{let t={task_id:e.id,device_id:this._view.child.device_id};await this._call("claim_task",t)&&(this._selected=e.id,Tt(this._view.child.sound))})}_giveBack(e){this._once(()=>this._call("release_task",{task_id:e.id,device_id:this._view.child.device_id}))}_select(e){this._selected=e.id,this.updateComplete.then(()=>this.renderRoot.querySelector(".big")?.scrollIntoView({block:"nearest",behavior:X()?"auto":"smooth"}))}_handIn(e){e.preventDefault();let{task:t,points:i,proof:s}=this._sheet,a=new FormData(e.target),r=String(a.get("text")??"").trim(),d=e.target.querySelector(".press");this._once(async()=>{let c=this._view.child.device_id;this._failure=void 0;let p;try{s&&(this._sent=0,p=await si(this.hass,s.blob,g=>{this._sent=g}))}catch(g){console.warn("Kinderarbeit:",F(g)),this._failure=this._t("photo_unsent"),this._sent=void 0;return}let u=t?await this._call("submit_task",{task_id:t.id,device_id:c,...r&&{text:r},...p&&{photo:p},...t.points_mode==="proposal"&&{points:i}}):await this._call("request_points",{device_id:c,text:r||this._t("see_photo"),points:i,...p&&{photo:p}});this._sent=void 0,u&&(t&&d&&this._throwConfetti(d),te(this._view.child.sound),this._closeSheet())})}async _photograph(e){let t=e.target,i=t.files?.[0];if(t.value="",!i||!this._sheet||this._sheet.preparing)return;let{task:s}=this._sheet,a=r=>{this._sheet?.preparing&&this._sheet.task===s&&(this._sheet={...this._sheet,preparing:!1,...r})};this._failure=void 0,this._sheet={...this._sheet,preparing:!0};try{a({proof:await _t(i)})}catch(r){console.warn("Kinderarbeit:",F(r)),this._sheet?.preparing&&(this._failure=this._t("photo_failed")),a({})}}_buy(e,t){this._once(async()=>{let i=await this._call("buy_reward",{reward_id:e.id,device_id:this._view.child.device_id,quantity:t},!0);if(!i?.response||!this._shop)return;this._shop={offer:e,quantity:t,bought:i.response.status},te(this._view.child.sound),await this.updateComplete;let s=this.renderRoot.querySelector("dialog .picture");s&&this._throwConfetti(s)})}_closeSheet(){this.renderRoot.querySelector("dialog")?.close()}_keepFocus(e){e.target.closest("button")&&e.preventDefault()}_setPoints(e){let{task:t}=this._sheet,i=t?.max_points??9999;this._sheet={...this._sheet,points:Math.max(1,Math.min(i,Math.round(e)||1))}}async _read(e,t){let i=this._speech?.id===e;if(i&&this._speech.loading||(We(),this._speech=void 0,i))return;let s=this._view?.speech;if(!s)return A(this,this._t("no_voice"));let a={id:e,loading:!0};this._speech=a;try{await _i(this.hass,s,t,()=>this._speech!==a?!1:(this._speech=a={id:e,loading:!1},!0))}catch(r){if(this._speech!==a)return;console.warn("Kinderarbeit:",F(r)),A(this,this._t("voice_failed"))}finally{this._speech===a&&(this._speech=void 0)}}_spoken(e){let t=this._taskWaits(e);return[e.title,...this._sorts({...e,from_pool:e.from_pool&&!this._view.pool.includes(e)}),e.judged&&!e.lock_reason&&this._t("parents_judge"),e.lock_reason?this._why(e):void 0,e.rejected?this._again(e):xt(e.description??""),t&&this._waitText(t),!e.lock_reason&&!e.judged&&(this._hurry(e)??this._due(e)),!e.lock_reason&&e.photo&&this._t("with_photo"),!e.lock_reason&&e.points_mode==="fixed"&&e.points&&$(e.points,this._view.currency)].filter(Boolean).join(". ")}_sorts({mandatory:e,info:t,from_pool:i}){return[e&&this._t("must"),t&&this._t("info"),i&&this._t("board")].filter(s=>!!s)}_again(e){return[e.lock_reason!=="missed"&&this._t("again"),e.rejection_reason].filter(Boolean).join(": ")}_hurry(e){let t=e.deadline??e.pool_until,i=t&&!e.info?mt(t):void 0;if(i===void 0)return;let s=Math.floor(i/6e4);return s>1?this._t("minutes_left",{n:s}):this._t("minute_left")}_due(e){let t=e.deadline;if(t)return this._t("until",{time:this._time(t)})}_why(e){return e.lock_reason==="missed"?this._t("missed"):e.lock_reason==="dependencies"?this._t("first",{titles:e.waits_for.join(", ")}):this._t("from",{time:this._time(e.available_from)})}_time(e){return H(this.hass,e)}_duration(e){return e>=3600?this._t("hours",{n:Math.round(e/360)/10}):this._t("minutes",{n:Math.round(e/60)})}render(){if(!this.hass)return h;let e=this._view;if(!e||this._problem)return l`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`;let{child:t}=e;return l`<ha-card
      style=${S({"--kid":O(t)})}
    >
      <header>
        <span class="badge">
          ${t.picture?l`<img src=${t.picture} alt="" />`:t.icon?l`<ha-icon .icon=${t.icon}></ha-icon>`:Ne(t.name)}
        </span>
        <div class="who">
          <h2>${t.name}</h2>
          ${De(this._t,e.progress)}
        </div>
        ${this._points(e)}
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks","mdi:format-list-checks")}
        ${this._tabButton("lately","mdi:receipt-text")}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab==="lately"?this._log(e.log):this._tasks(e)}
      </div>
      ${this._shop?this._shopDialog(e,this._shop):this._sheet?this._dialog(this._sheet):this._about?this._aboutDialog(this._about):h}
    </ha-card>`}_points(e){let t=$(e.balance,e.currency),i=w({pts:!0,debt:e.balance<0});return!e.rewards.length&&!e.purchases.length?l`<span class=${i} aria-label=${t}>${this._amount(e.balance)}</span>`:l`<button
      class=${i}
      aria-label="${t}, ${this._t("shop")}"
      @click=${()=>{this._shop={}}}
    >
      ${this._amount(e.balance)}
      <span class="to-shop"><ha-icon icon="mdi:shopping"></ha-icon>${this._t("shop")}</span>
    </button>`}_amount(e){return l`<span class="amount"
      >${typeof e=="number"?C(e):e}<ha-icon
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
    >`}_color(e){return S({"--task":N(e.icon??e.title,Z)})}_split(e){let t=[...e.tasks].sort(gi),i=t.filter(s=>!s.lock_reason);return{goals:i.filter(s=>s.info),open:i.filter(s=>!s.info),locked:t.filter(s=>s.lock_reason)}}_allDone(e){return l`<div class="none">
      <ha-icon .icon=${Object.values(e.progress).some(Me)?"mdi:party-popper":"mdi:sofa"}></ha-icon>
      ${this._t("all_done")}${this._sayText("all_done")}
    </div>`}_tasks(e){let{goals:t,open:i,locked:s}=this._split(e),a=this._config?.big_icons?[...i,...s].find(r=>r.id===this._selected)??i[0]:void 0;return l`
      ${t.length?this._goals(t):h}
      ${a?this._bigTicket(a):h}
      ${i.length?this._list(i,a):this._allDone(e)}
      ${e.pool.length?l`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${b(e.pool,r=>r.id,r=>this._note(r))}</div>
          </section>`:h}
      ${s.some(r=>r!==a)?l`<h3>${this._t("locked")}</h3>
            ${this._list(s,a)}`:h}
      ${this._addButton()}
    `}_goals(e){return l`<section class="goals">
      <h3>
        <ha-icon icon="mdi:bullseye-arrow"></ha-icon>${this._t(e.length>1?"goals":"info")}
      </h3>
      ${b(e,({id:t})=>t,t=>l`<div class="goal" data-id=${t.id} style=${this._color(t)}>
          <span class="icon">${this._icon(t)}</span>
          <span class="text"><b>${t.title}</b>${this._details(t)}</span>
          ${this._worth(t)} ${this._sayTask(t)}
        </div>`)}
    </section>`}_list(e,t){if(!this._config?.big_icons)return b(e,s=>s.id,s=>this._ticket(s));let i=e.filter(s=>s!==t);return i.length?l`<div class="grid">
          ${b(i,s=>s.id,s=>this._tile(s))}
        </div>`:h}_sayButton(e,t,i){if(!this._config?.tts_engine)return h;let s=this._speech?.id===e?this._speech:void 0,a=!!s?.loading;return l`<button
      class=${w({say:!0,speaking:!!s&&!a})}
      aria-busy=${a}
      aria-label=${this._t("read_aloud",{title:t})}
      @click=${()=>this._read(e,i.replaceAll(" × ",` ${this._t("times")} `))}
    >
      <ha-icon icon="mdi:volume-high"></ha-icon>
      ${a?l`<span class="ring"></span>`:h}
    </button>`}_sayTask(e){return this._sayButton(e.id,e.title,this._spoken(e))}_worth(e){return e.lock_reason?h:e.points_mode==="proposal"?this._amount(e.points?`${C(e.points)}?`:"?"):e.points?this._amount(e.points):h}_details(e){if(e.lock_reason)return l`<small
          ><ha-icon .icon=${this._lockIcon(e)}></ha-icon><span>${this._why(e)}</span></small
        >${this._sortLine(e)}${this._aboutTask(e)}`;let t=[e.judged?this._t("parents_judge"):this._due(e),e.points_mode==="proposal"&&this._t("you_propose"),e.photo&&this._t("with_photo")].filter(Boolean),i=this._taskWaits(e);return l`${e.rejected&&!e.rejection_reason?l`<small class="again">${this._t("again")}</small>`:h}
    ${this._aboutTask(e)}
    ${i?this._waitTag(i):h}
    ${e.judged?h:this._countdown(e.deadline)}
    ${this._sortLine({...e,info:!1},t.join(" · "))}`}_sortLine({mandatory:e,info:t,from_pool:i},s=""){let a=(r,d)=>l`<span class="tag"><ha-icon .icon=${r}></ha-icon>${d}</span>`;return e||t||i||s?l`<small class="sort"
          >${e?l`<em>${this._t("must")}</em>`:h}
          ${t?a("mdi:bullseye-arrow",this._t("info")):h}
          ${i?a("mdi:pin",this._t("board")):h} ${s}</small
        >`:h}_aboutTask(e){let{id:t,title:i,description:s,rejection_reason:a}=e,r=e.lock_reason==="missed",d=[a&&{head:this._t(r?"why_not":"why_again"),text:a,loud:!0},s&&{head:this._t("what_to_do"),text:s,formatted:!0}].filter(p=>!!p),c=this._t(a?r?"about_why":"again":"more_info");return this._aboutButton(c,{id:t,title:i,sort:e,parts:d})}_aboutButton(e,t){if(!t.parts.length)return h;let i=t.parts.some(s=>s.loud);return l`<button
      class=${w({about:!0,loud:i})}
      aria-label="${e}: ${t.title}"
      @click=${()=>{this._about=t}}
    >
      <ha-icon .icon=${i?"mdi:message-alert":"mdi:information-outline"}></ha-icon
      >${e}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`}_aboutDialog({id:e,title:t,sort:i,parts:s}){let a=[t,...i?this._sorts(i):[],...s.map(({head:r,text:d,formatted:c})=>`${r}: ${(c?xt(d):d).trim().replace(/\.$/,"")}`)].join(". ");return l`<dialog aria-label=${t} @close=${this._closed}>
      <div class="shop">
        ${this._dialogTop(t,this._sayButton(`about-${e}`,t,a))}
        ${i?this._sortLine(i):h}
        ${s.map(({head:r,text:d,loud:c,formatted:p})=>l`<section class=${w({part:!0,loud:!!c})}>
            <h4>
              ${c?l`<ha-icon icon="mdi:message-alert"></ha-icon>`:h}${r}
            </h4>
            ${p?Ke(d):l`<p>${d}</p>`}
          </section>`)}
        <button class="press" @click=${this._closeSheet}>${this._t("got_it")}</button>
      </div>
    </dialog>`}_countdown(e){return e?l`<kinderarbeit-countdown .until=${e}></kinderarbeit-countdown>`:h}_backButton(e){return e.from_pool&&!e.lock_reason?l`<button class="back" @click=${()=>this._giveBack(e)}>
          <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
        </button>`:h}_sayText(e){return this._sayButton(e,this._t(e),this._t(e))}_addButton(){let e=this._extraWaits(),t=[this._t("add"),e&&this._waitText(e)].filter(Boolean).join(". ");return l`<div class="add">
      <button
        ?disabled=${!!e}
        @click=${()=>{this._sheet={points:3}}}
      >
        <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
        ${e?this._waitTag(e):h}
      </button>
      ${this._sayButton("add",this._t("add"),t)}
    </div>`}_tile(e){let t=!!e.lock_reason,i=this._taskWaits(e);return l`<button
      class=${w({tile:!0,off:t,waits:!!i})}
      data-id=${e.id}
      style=${t?h:this._color(e)}
      @click=${()=>this._select(e)}
    >
      ${e.rejected&&!t?l`<span class="flag" role="img" aria-label=${this._t("again")}
            ><ha-icon icon="mdi:message-alert"></ha-icon
          ></span>`:h}
      ${this._icon(e)}
      <span class="name">${e.title}</span>
      ${this._sortLine(e)} ${this._worth(e)}
      ${i?this._waitTag(i):h}
      ${t?h:this._countdown(e.deadline)}
      ${t?l`<span class="why"
            ><ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}</span
          >`:h}
    </button>`}_ticket(e){let t=!!e.lock_reason,i=!!this._taskWaits(e),s=this._worth(e);return l`<div data-id=${e.id}>
      <div
        class=${w({ticket:!0,off:t,waits:i,missed:e.lock_reason==="missed",go:this._stamped===e.id})}
        style=${t?h:this._color(e)}
      >
        <span class="icon">${this._icon(e)}</span>
        <span class="text">
          <b>${e.title}</b>
          ${this._details(e)}
        </span>
        ${t?h:l`<span class="stub">
                ${s===h?l`<ha-icon
                      .icon=${e.photo?"mdi:camera":"mdi:check-bold"}
                    ></ha-icon>`:s}
              </span>
              <button
                    class="all"
                    ?disabled=${i}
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
        >${[e.claim_timeout&&this._t("time_left",{time:this._duration(e.claim_timeout)}),e.pool_until&&this._t("until",{time:this._time(e.pool_until)})].filter(Boolean).join(" · ")}</small
      >
      ${this._countdown(e.pool_until)} ${this._aboutTask(e)}
      <button
        class="take"
        ?disabled=${!!e.lock_reason}
        @click=${()=>this._take(e)}>
        ${e.lock_reason?this._why(e):l`${this._t("take")}${this._worth(e)}`}
      </button>
    </div>`}_bigTicket(e){let t=!!e.lock_reason;return l`<div>
      <div
        class=${w({big:!0,off:t,go:this._stamped===e.id})}
        style=${this._color(e)}
      >
        <div class="picture">
          ${e.reference?l`<kinderarbeit-photo
                .hass=${this.hass}
                .path=${e.reference}
                .alt=${this._t("should_look")}
                >${this._icon(e)}</kinderarbeit-photo
              >`:this._icon(e)}
          ${this._sayTask(e)}
        </div>
        <h3>${e.title}</h3>
        ${t?l`<div class="text">${this._sortLine(e)}${this._aboutTask(e)}</div>`:l`<div class="text">${this._details(e)}</div>`}
        ${this._worth(e)}
        <hr />
        ${t?l`<p class="locked">
              <ha-icon .icon=${this._lockIcon(e)}></ha-icon>${this._why(e)}
            </p>`:l`<button
              class="press"
              ?disabled=${!!this._taskWaits(e)}
              @click=${()=>this._finish(e)}
            >
              <ha-icon .icon=${e.photo?"mdi:camera":"mdi:stamper"}></ha-icon
              >${this._t("done")}
            </button>`}
        ${this._seal()}
      </div>
      ${this._backButton(e)}
    </div>`}_log(e){if(!e.length)return l`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
        ${this._sayText("nothing_yet")}
      </div>`;let t=this._allDays?e:e.slice(0,2);return l`${b(t,({entries:i})=>pe(this.hass,this._t,i[0].at),({entries:i,total:s})=>l`<div class="receipt">
        <h3>${pe(this.hass,this._t,i[0].at)}</h3>
        ${b(i,a=>a.id,a=>this._line(a))}
        <div class="sum"><span>${this._t("total")}</span>${this._amount(j(s))}</div>
      </div>`)}
    ${t.length<e.length?l`<button
          class="back"
          @click=${()=>{this._allDays=!0}}
        >
          <ha-icon icon="mdi:chevron-down"></ha-icon>${this._t("show_more")}
        </button>`:h}`}_line(e){let t=e.points<0?"deduction":"bonus",i={task:"mdi:check-bold",request:"mdi:hand-heart",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:close-thick",missed:"mdi:close-thick",reversal:"mdi:undo-variant",waiting:"mdi:timer-sand",rejected:e.again?"mdi:replay":"mdi:thumb-down",purchase:"mdi:shopping",refund:"mdi:undo-variant"}[e.type],s=e.note?this._t("feedback"):void 0,a={task:s,request:s,manual:e.title?this._t(t):void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:e.again?`${this._t("taken_back")}, ${this._t("try_again")}`:this._t("taken_back"),waiting:this._t("waiting"),rejected:this._t(e.again?"try_again":"rejected"),purchase:e.status==="pending"||e.status==="open"?this._purchaseStatus(e.status):this._t("purchase"),refund:this._t("refunded")}[e.type],r=e.type==="waiting"||!e.points,d=e.title??this._t(t),c=[a,e.note].filter(Boolean).join(": "),p=e.note&&e.note.length>Qi?e.note:void 0,u=p?a===s?void 0:a:c,g=!!p&&e.type!=="waiting",m=[p&&{head:a??this._t("feedback"),text:p,loud:g},e.description&&{head:this._t("what_to_do"),text:e.description,formatted:!0}].filter(f=>!!f),_=e.points&&$(e.points,this._view.currency,r?C:j);return l`<div
      class=${w({line:!0,quiet:e.type==="waiting",minus:e.points<0&&e.type!=="purchase"})}
    >
      <time>${ue(this.hass,e.at)}</time>
      <ha-icon .icon=${e.icon??i}></ha-icon>
      <span>
        ${d} ${u?l`<small>${u}</small>`:h}
        <span class="foot">
          ${this._sortLine(e)}
          ${this._aboutButton(this._t(g?"feedback":"more_info"),{id:e.id,title:d,sort:e,parts:m})}
        </span>
      </span>
      <b
        >${e.points?r?`(${e.points})`:j(e.points):l`<ha-icon
              .icon=${e.type==="task"?"mdi:check-bold":i}
            ></ha-icon>`}</b
      >
      ${this._sayButton(e.id,d,[d,...this._sorts(e),c,_].filter(Boolean).join(". "))}
    </div>`}_dialogTop(e,t=h){return l`<div class="top">
      <h3>${e}</h3>
      ${t}
      <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
        <ha-icon icon="mdi:close-thick"></ha-icon>
      </button>
    </div>`}_purchaseStatus(e){return this._t(e==="pending"?"waiting":"to_redeem")}_closed(){this._releasePage?.(),this._sheet=this._shop=this._about=this._failure=void 0}_problemLine(){return this._failure?l`<p class="failure" role="alert">${this._failure}</p>`:h}_shopDialog(e,{offer:t,quantity:i=1,bought:s}){return l`<dialog aria-label=${this._t("shop")} @close=${this._closed}>
      <div class="shop">
        ${s?this._bought(t,i,s):t?this._checkout(e,t,i):this._shelf(e)}
        ${this._problemLine()}
      </div>
    </dialog>`}_shelf(e){return l`${this._dialogTop(this._t("shop"),this._amount(e.balance))}
      ${e.rewards.length?l`<div class="shelf">
            ${b(e.rewards,({id:t})=>t,t=>this._offer(e,t))}
          </div>`:l`<p class="empty-shop">${this._t("empty_shop")}${this._sayText("empty_shop")}</p>`}
      ${e.purchases.length?l`<h3>${this._t("your_purchases")}</h3>
            ${b(e.purchases,({id:t})=>t,({id:t,title:i,icon:s,status:a})=>l`<div class="bought">
                <ha-icon .icon=${s??Ye}></ha-icon>
                <span><b>${i}</b><small>${this._purchaseStatus(a)}</small></span>
                ${this._sayButton(t,i,`${i}. ${this._purchaseStatus(a)}`)}
              </div>`)}`:h}`}_offer(e,t){let{id:i,title:s,description:a,icon:r,price:d}=t,c=d-e.balance,p=[s,a,$(d,e.currency),c>0&&this._t("missing_points",{n:$(c,e.currency)})];return l`<div
      class=${w({offer:!0,off:c>0})}
      style=${S({"--task":N(r??s,Z)})}
    >
      <div class="picture">
        <ha-icon .icon=${r??Ye}></ha-icon>
        ${this._sayButton(i,s,p.filter(Boolean).join(". "))}
      </div>
      <b>${s}</b>
      ${a?l`<small>${a}</small>`:h}
      ${c>0?l`<span class="saved" role="img" aria-label=${this._t("missing_points",{n:$(c,e.currency)})}
            ><i style=${S({width:`${100*Math.max(0,e.balance)/d}%`})}></i
            ><span>${this._t("missing_points",{n:c})}</span></span
          >`:h}
      <button
        class="take"
        ?disabled=${c>0}
        aria-label="${this._t("buy_for",{title:s})}: ${$(d,e.currency)}"
        @click=${()=>{this._failure=void 0,this._shop={offer:t}}}
      >
        ${c>0?l`<ha-icon icon="mdi:lock"></ha-icon>`:h}
        ${this._amount(d)}
      </button>
    </div>`}_checkout(e,t,i){let{id:s,title:a,icon:r,approval:d,max_quantity:c}=t,p=t.price*i,u=e.balance-p,g=u<0?this._t("missing_points",{n:$(-u,e.currency)}):this._t("left_after",{n:$(u,e.currency)}),m=d&&this._t("parents_agree");return l`${this._dialogTop(a)}
      <div
        class="picture"
        style=${S({"--task":N(r??a,Z)})}
      >
        <ha-icon .icon=${r??Ye}></ha-icon>
        ${this._sayButton(s,a,[fi(i,a),$(p,e.currency),g,m].filter(Boolean).join(". "))}
      </div>
      ${c>1?this._quantity(t,i,c,e.balance):h}
      <p>${g}${m?l`<br />${m}`:h}</p>
      <button
        class="press"
        ?disabled=${this._busy||u<0}
        @click=${()=>this._buy(t,i)}
      >
        ${this._t("buy")} ${this._amount(p)}
      </button>
      <button
        class="back"
        @click=${()=>{this._failure=void 0,this._shop={}}}
      >
        <ha-icon icon="mdi:arrow-left"></ha-icon>${this._t("back")}
      </button>`}_quantity(e,t,i,s){let a=(r,d,c)=>l`<button
      type="button"
      aria-label=${this._t(d)}
      ?disabled=${r<1||r>t&&(r>i||r*e.price>s)}
      @click=${()=>{this._failure=void 0,this._shop={offer:e,quantity:r}}}
    >
      <ha-icon .icon=${c}></ha-icon>
    </button>`;return l`<div class="steps">
      ${a(t-1,"less","mdi:minus-thick")}
      <span class="amount" role="status" aria-label=${this._t("how_many",{n:t})}
        >${t} ×</span
      >
      ${a(t+1,"more","mdi:plus-thick")}
    </div>`}_bought(e,t,i){let{id:s,icon:a}=e,r=fi(t,e.title),d=this._t(`bought_${i}`);return l`${this._dialogTop(r)}
      <div
        class="picture"
        style=${S({"--task":N(a??e.title,Z)})}
      >
        <ha-icon .icon=${a??Ye}></ha-icon>
        ${this._sayButton(s,r,`${r}. ${d}`)}
      </div>
      <p>${d}</p>
      <button class="press" @click=${this._closeSheet}>${this._t("great")}</button>`}_camera({proof:e,preparing:t}){return l`<label class=${w({camera:!0,taken:!!e})}>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ?disabled=${this._busy||t}
        @change=${this._photograph}
      />
      ${e?l`<img src=${e.url} alt="" decoding="sync" />`:h}
      ${t?de(this._t("photo_preparing")):this._sent!==void 0?de(this._t("photo_sending",{n:Math.round(this._sent*100)}),this._sent):l`<span
              ><ha-icon .icon=${e?"mdi:camera-retake":"mdi:camera"}></ha-icon
              >${this._t(e?"retake_photo":"take_photo")}</span
            >`}
    </label>`}_dialog(e){let{task:t,points:i,proof:s,preparing:a}=e,r=t?.title??this._t("what_did_you_do"),d=!t||t.points_mode==="proposal",c=t?this._taskWaits(t):this._extraWaits();return l`<dialog
      aria-label=${r}
      @close=${this._closed}
    >
      <form @submit=${this._handIn}>
        ${this._dialogTop(r)}
        ${t?.reference?l`<figure>
              <figcaption>${this._t("should_look")}</figcaption>
              <kinderarbeit-photo
                .hass=${this.hass}
                .path=${t.reference}
                .alt=${this._t("should_look")}
              ></kinderarbeit-photo>
            </figure>`:h}
        ${t?.photo&&t.photo_hint?l`<div class="hint">
              <p>${t.photo_hint}</p>
              ${this._sayButton(`hint-${t.id}`,r,t.photo_hint)}
            </div>`:h}
        ${!t||t.photo||t.kind==="extra"?this._camera(e):h}
        ${d?l`<textarea
              name="text"
              rows="2"
              maxlength="500"
              ?required=${!t&&!s}
              aria-label=${this._t("details")}
              placeholder=${this._t(t?"example_task":"example_request")}
            ></textarea>`:h}
        ${d?l`<div class="steps" @mousedown=${this._keepFocus}>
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
                  max=${t?.max_points??h}
                  aria-label=${this._view.currency.name}
                  .value=${String(i)}
                  @change=${p=>this._setPoints(Number(p.target.value))}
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
        <button class="press" ?disabled=${this._busy||a||!!c||t?.photo&&!s}>
          ${this._t("hand_in")} ${c?this._waitTag(c):h}
        </button>
        ${this._problemLine()}
      </form>
    </dialog>`}};var Je=class extends y{static{this.properties={hass:{attribute:!1},_config:{state:!0}}}setConfig(n){this._config=n}render(){if(!this.hass||!this._config)return h;let n=I(this.hass.language),e=[{name:"device_id",selector:{select:{mode:"dropdown",options:He(this.hass).map(s=>({value:s.id,label:s.name_by_user??s.name??"?"}))}}},{name:"big_icons",selector:{boolean:{}}},{name:"tts_engine",selector:{entity:{domain:"tts"}}},{name:"cooldown",selector:{number:{min:0,max:1440,mode:"box",unit_of_measurement:n("minutes_unit")}}}],t={device_id:n("card_child"),big_icons:n("card_big_icons"),tts_engine:n("card_tts"),cooldown:n("card_cooldown")},i={device_id:n("card_child_help"),tts_engine:n("card_tts_help"),cooldown:n("card_cooldown_help")};return l`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${e}
      .computeLabel=${s=>t[s.name]}
      .computeHelper=${s=>i[s.name]}
      @value-changed=${s=>{s.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s.detail.value},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};var P=B(class extends z{constructor(o){if(super(o),o.type!==T.PROPERTY&&o.type!==T.ATTRIBUTE&&o.type!==T.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Zt(o))throw Error("`live` bindings can only contain a single expression")}render(o){return o}update(o,[n]){if(n===v||n===h)return n;let e=o.element,t=o.name;if(o.type===T.PROPERTY){if(n===e[t])return v}else if(o.type===T.BOOLEAN_ATTRIBUTE){if(!!n===e.hasAttribute(t))return v}else if(o.type===T.ATTRIBUTE&&e.getAttribute(t)===n+"")return v;return Ee(o),n}});var Qe=k`
  ${ze}
  :host {
    --text: var(--primary-text-color, light-dark(#1c1c1c, #e4e4e4));
    --soft: var(--secondary-text-color, light-dark(#606060, #a8a8a8));
    --line: var(--divider-color, light-dark(#e0e0e0, #3a3a3a));
    --back: var(--ha-card-background, var(--card-background-color, light-dark(#fff, #1c1c1c)));
    --fill: color-mix(in srgb, var(--main) 12%, var(--back));
    --page: color-mix(in srgb, var(--main) 11%, var(--back));
    --band: light-dark(#0b6e8f, #0d5069);
    --bar: var(--main);
    --shadow: 0 1px 3px light-dark(#0b2a3a40, #0008);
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
    background: var(--page);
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
  textarea:focus-visible,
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
  .face,
  .colored {
    --board: #4d5b6b;
    /* Black or white, whatever is easier to read on the color. */
    --on-kid: #fff;
    --on-kid: oklch(from var(--kid, var(--board)) clamp(0, (0.57 - l) * 1000, 1) 0 0);
  }
  .colored {
    --soft: var(--on-kid);
    --bad: var(--on-kid);
    --mark-open: var(--on-kid);
    --mark-done: var(--on-kid);
    --mark-missed: var(--on-kid);
    background: var(--kid, var(--board));
    color: var(--on-kid);
  }
  .colored .face {
    background: #fff;
    color: #1c1c1c;
  }
  .icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--task);
    color: #fff;
  }
  .off .icon {
    background: var(--fill);
    color: var(--soft);
  }
  .face {
    display: grid;
    flex: none;
    place-items: center;
    overflow: hidden;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--kid, var(--board));
    color: var(--on-kid);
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
    background: var(--band);
    color: #fff;
  }
  header ha-icon {
    font-size: 26px;
  }
  h2 {
    flex: 1;
    font-size: 20px;
    font-weight: 600;
  }
  header button {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -9px;
  }
  header button:last-child {
    margin-inline-start: 0;
  }
  header button:first-child {
    margin-inline-end: 0;
  }
  header button:focus-visible {
    outline-color: currentcolor;
  }
  .count {
    min-width: 28px;
    padding: 3px 8px;
    border-radius: 14px;
    background: #fff;
    color: #b3261e;
    font-weight: 700;
    text-align: center;
  }
  section {
    display: grid;
    gap: 10px;
    padding: 14px 16px;
  }
  section + section {
    padding-top: 4px;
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
    border-inline-start: 8px solid var(--kid, var(--main));
    border-radius: 12px;
    background: color-mix(in srgb, var(--kid, var(--main)) 14%, var(--back));
    box-shadow: var(--shadow);
  }
  article .what {
    flex: 1 1 130px;
  }
  article b {
    font-size: 17px;
  }
  q {
    display: block;
    margin-top: 4px;
    font-style: italic;
  }
  .doubt {
    display: flex;
    gap: 6px;
    margin-top: 6px;
    color: var(--text);
    font-size: 15px;
  }
  .doubt ha-icon {
    font-size: 20px;
  }
  .say {
    display: grid;
    flex: none;
    align-self: start;
    place-items: center;
    width: 44px;
    height: 44px;
    color: var(--soft);
  }
  .say[aria-expanded="true"] {
    color: var(--main);
  }
  .comment {
    flex: 1 1 100%;
    box-sizing: border-box;
    min-width: 0;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: var(--back);
    color: var(--text);
    font: inherit;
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
    border: 2px solid var(--main);
    color: var(--main);
  }
  .wide.danger {
    border-color: currentcolor;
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
    overflow: hidden;
    border-radius: 12px;
    background: var(--back);
    box-shadow: var(--shadow);
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 64px;
    padding: 10px 12px;
  }
  /* The whole row opens, except for what is above it. */
  .row .open {
    display: grid;
  }
  .row .open::after {
    position: absolute;
    inset: 0;
    content: "";
  }
  .name {
    display: flex;
    align-items: center;
  }
  .edit {
    position: relative;
    z-index: 1;
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -11px 0;
  }
  .edit ha-icon {
    font-size: 18px;
  }
  .row .open:focus-visible {
    outline: none;
  }
  .row .open:focus-visible::after {
    outline: 2px solid var(--on-kid);
    outline-offset: -4px;
  }
  .row:focus-visible {
    outline-color: var(--on-kid);
    outline-offset: -4px;
  }
  .kid > .tasks {
    padding: 4px 12px;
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
    padding: 10px 12px;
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
  .tasks > :first-child {
    border-top: 0;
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
    min-height: 52px;
    padding: 6px 12px 6px 10px;
    border-inline-start: 6px solid var(--kid, var(--soft));
    border-radius: 10px;
    background: var(--back);
    box-shadow: var(--shadow);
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
    background: var(--good);
    color: light-dark(#fff, #0e2415);
  }
  .type.back {
    background: light-dark(#f2b632, #f0c05a);
    color: #2e1f00;
  }
  .type.bad {
    background: var(--bad);
    color: light-dark(#fff, #33100d);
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

  dialog :is(input:not([type="checkbox"]), textarea, ha-form, ha-icon-picker) {
    user-select: text;
    -webkit-user-select: text;
  }
  dialog {
    /* Browsers let everyone select what is in a dialog. */
    cursor: default;
    user-select: none;
    -webkit-user-select: none;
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
  input,
  textarea {
    color: var(--text);
    font: inherit;
  }
  textarea {
    /* Grows with the text, where browsers can do that. */
    field-sizing: content;
    display: block;
    width: 100%;
    min-height: 84px;
    max-height: 320px;
    padding: 11px 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
    resize: vertical;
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
  details {
    border: 1px solid var(--fill);
    border-radius: 12px;
  }
  summary {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 8px 12px;
    border-radius: 11px;
    background: var(--fill);
    list-style: none;
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:focus-visible {
    outline: 2px solid var(--main);
    outline-offset: 2px;
  }
  summary > ha-icon:first-child {
    color: var(--main);
  }
  details[open] .chevron {
    rotate: 180deg;
  }
  .part {
    display: grid;
    gap: 14px;
    padding: 14px 12px;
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
  .photo {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .photo[aria-busy="true"] {
    opacity: 0.5;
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
  .reference {
    flex: none;
    overflow: hidden;
    width: 96px;
    height: 72px;
    border-radius: 10px;
    background: var(--soft);
    object-fit: cover;
  }
  .chips.tags {
    margin-bottom: 12px;
  }
  .chips.tags:empty {
    display: none;
  }
  .chips.tags .chip {
    gap: 6px;
    padding: 5px 12px;
    font-size: 15px;
  }
  .chips.filter .chip:not([aria-pressed="true"]) {
    background: none;
    box-shadow: inset 0 0 0 1px var(--soft);
  }
  .new-tag {
    display: flex;
    gap: 8px;
  }
  .new-tag input {
    flex: 1;
    min-width: 0;
  }
  .new-tag .chip[disabled] {
    opacity: 0.5;
  }
  .labels {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 4px;
  }
  .tag.label {
    --tag: var(--soft);
    margin: 0;
    padding: 1px 8px;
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
    .endless i {
      animation-duration: 3s;
    }
  }
`;var vi=k`
  .list {
    gap: 8px;
  }
  .list > .task {
    min-height: 62px;
    padding: 8px 12px;
    border: 0;
    border-radius: 12px;
    background: var(--back);
    box-shadow: var(--shadow);
  }
  .task .minus .amount ha-icon {
    color: inherit;
  }
  form :disabled {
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
`;var en={mandatory:"mdi:exclamation-thick",pool:"mdi:pin",extra:"mdi:hand-heart"},tn=350,xi="mdi:broom",Xe=class extends y{constructor(e){super();this._missing=[];this._t=I("en");this._busy=!1;new ee(this,()=>"",["_view",...e],["_sheet"])}static{this.styles=Qe}static{this.properties={hass:{attribute:!1},_view:{state:!0},_problem:{state:!0},_sheet:{state:!0},_failure:{state:!0},_help:{state:!0},_missing:{state:!0}}}static getStubConfig(){return{}}static getConfigForm(){return{schema:[]}}setConfig(){}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),pi().catch(()=>{}),qe().catch(()=>{}),this.hass&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._releasePage?.(),this._unsubscribe?.(),this._unsubscribe=void 0}_subscribe(){this._unsubscribe?.(),this._problem=void 0,this._unsubscribe=Ge(this.hass,{type:this._command},e=>{this._view=e.children?e:void 0,this._problem=e.children?void 0:this._t("not_allowed")},e=>{this._problem=this._t(e)})}shouldUpdate(e){if(!e.has("hass"))return!0;let t=e.get("hass");return e.size>1||t?.language!==this.hass?.language||t?.themes?.darkMode!==this.hass?.themes?.darkMode}willUpdate(){this.hass&&(this._t=I(this.hass.language),this.style.colorScheme=this.hass.themes?.darkMode?"dark":"light")}updated(e){if(this.hass&&!this._unsubscribe&&this.isConnected&&this._subscribe(),e.has("_sheet")&&this._sheet){let t=this.renderRoot.querySelector("dialog");t!==this._opened&&(this._opened=t,t.showModal(),this._releasePage=Ie());let i=e.get("_sheet");i&&i.kind!==this._sheet.kind&&(t.scrollTop=0)}e.has("_failure")&&this._failure&&this.renderRoot.querySelector(".failure")?.scrollIntoView({block:"nearest"})}async _call(e,t,i=!1){this._failure=void 0;try{return await this.hass.callService("kinderarbeit",e,t,void 0,!1,i)??{}}catch(s){let a=await Fe(this.hass,s);this._sheet?this._failure=a:A(this,a);return}}async _once(e){if(!this._busy){this._busy=!0;try{await e(),await new Promise(t=>setTimeout(t,tn))}finally{this._busy=!1}}}_finish(e,t){this._once(async()=>{await this._call(e,t)&&this._close()})}_close(){this.renderRoot.querySelector("dialog")?.close()}render(){return this.hass?!this._view||this._problem?l`<ha-card class="empty">${this._problem??this._t("loading")}</ha-card>`:l`<ha-card>
      ${this._content(this._view)} ${this._sheet?this._dialog(this._sheet):h}
    </ha-card>`:h}_amount(e){return l`<span class="amount"
      >${e}<ha-icon .icon=${this._view.currency.icon}></ha-icon
    ></span>`}_tag(e){let t=e&&en[e];return t?l`<span class="tag ${e}"
      ><ha-icon .icon=${t}></ha-icon>${this._t(`kind_${e}`)}</span
    >`:h}_icon(e,t){return l`<span class="icon" style=${S({"--task":N(e||t,Z)})}
      ><ha-icon .icon=${e}></ha-icon
    ></span>`}_face(e){return e?l`<span class="face" style=${S({"--kid":O(e)})}
      >${e.picture?l`<img src=${e.picture} alt="" />`:e.icon?l`<ha-icon .icon=${e.icon}></ha-icon>`:Ne(e.name)}</span
    >`:l`<span class="face"><ha-icon icon="mdi:bulletin-board"></ha-icon></span>`}_stepper(e,t,i,{max:s=9999,label:a}={}){let r=d=>{let c=Math.max(t,Math.min(s,Math.round(d)||0));return i(c),c};return l`<div
      class="stepper"
      @mousedown=${d=>{d.target.closest("button")&&d.preventDefault()}}
    >
      <button type="button" aria-label=${this._t("less")} @click=${()=>r(e-1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <label class="amount">
        <input
          type="number"
          inputmode="numeric"
          min=${t}
          max=${s}
          aria-label=${a??this._view.currency.name}
          .value=${String(e)}
          @change=${d=>{let c=d.target;c.value=String(r(Number(c.value)))}}
        />${a?h:l`<ha-icon .icon=${this._view.currency.icon}></ha-icon>`}
      </label>
      <button type="button" aria-label=${this._t("more")} @click=${()=>r(e+1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`}_choice(e,t,i){return l`<button type="button" class="chip" aria-pressed=${t} @click=${i}>
      ${e}
    </button>`}_iconPicker(e,t){return l`<ha-icon-picker
      .hass=${this.hass}
      .label=${this._t("icon")}
      .value=${e??""}
      @value-changed=${i=>{i.stopPropagation(),t(i.detail.value||null)}}
    ></ha-icon-picker>`}_helpFor(e,t){let i=this._help===e;return l`<button
      type="button"
      class="help"
      aria-label=${this._t("help_for",{label:t})}
      aria-expanded=${i}
      @click=${()=>{this._help=i?void 0:e}}
    >
      <ha-icon icon="mdi:help-circle-outline"></ha-icon>
    </button>`}_explain(...e){return this._help&&e.includes(this._help)?l`<p class="explain" role="status">${this._t(`help_${this._help}`)}</p>`:h}_time(e,t,i,s){let a=s??this._t(`${e}_time`);return l`<div class="field">
      <span class="head"
        ><label for=${e}>${a}</label>${this._helpFor(e,a)}</span
      >
      <input
        type="time"
        id=${e}
        ?required=${!!s}
        .value=${P(t?.slice(0,5)??"")}
        @input=${r=>i(r.target.value||null)}
      />
    </div>`}_check(e,t,i){let s=this._t(e);return l`<div class="head">
        <label class="check"
          ><input
            type="checkbox"
            .checked=${t}
            @change=${a=>i(a.target.checked)}
          />${s}</label
        >${this._helpFor(e,s)}
      </div>
      ${this._explain(e)}`}_dialog(e){let[t,i]=this._form(e);return l`<dialog
      aria-label=${t}
      @close=${()=>{this._releasePage?.(),this._sheet=void 0,this._failure=void 0,this._help=void 0,this._missing=[]}}
    >
      <form @submit=${this._submitSheet}>
        <div class="top">
          <h3>${t}</h3>
          <button type="button" aria-label=${this._t("close")} @click=${this._close}>
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        ${i}
        ${this._failure?l`<p class="failure" role="alert">${this._failure}</p>`:h}
      </form>
    </dialog>`}};var ge={title:"",description:null,icon:xi,mandatory:!1,points:1,points_mode:"fixed",max_points:null,penalty:0,on_deadline:"miss",photo:!1,photo_hint:null,reference:null,show_reference:!1,info:!1,approval:"parent",script:null,script_data:{},max_rejections:2,after_approval:!1,pool_time:null,claim_timeout:null,available_from:null,deadline:null,depends_on:[]},tt=o=>[...new Set(o.flatMap(({tags:n})=>n))].sort((n,e)=>n.localeCompare(e)),et=({tags:o},n)=>n?o.includes(n):!o.length,M=(o,n)=>o.includes(n)?o.filter(e=>e!==n):[...o,n],yi=new Set(["submission"]),nn={handleEvent:o=>{o.currentTarget.open=!0},capture:!0};function wi(o){return Object.fromEntries(Object.entries(o).filter(([,n])=>n!=null&&n!==""))}var _e=class extends Xe{constructor(){super(...arguments);this._loading=!1;this._looking=[]}static{this.properties={_looking:{state:!0},_loading:{state:!0}}}_wanted(e){return this._looking.filter(t=>e.some(i=>et(i,t)))}_found(e){let t=this._wanted(e);return t.length?e.filter(i=>t.some(s=>et(i,s))):e}_tagFilter(e){let t=tt(e);if(!t.length)return h;let i=this._wanted(e);return e.some(s=>et(s,""))&&t.push(""),l`<div class="chips tags filter" role="group" aria-label=${this._t("filter_tags")}>
      ${t.map(s=>this._choice(l`${s||this._t("untagged")}
            <small>${e.filter(a=>et(a,s)).length}</small>`,i.includes(s),()=>{this._looking=M(i,s)}))}
    </div>`}_taskData(e){let t=e.photo&&!e.info,i=e.points_mode==="proposal"&&!e.info,s=e.approval==="automatic"?e.script:null;return{title:e.title.trim(),description:e.description?.trim()||null,icon:e.icon,mandatory:e.mandatory,points:i&&e.max_points?Math.min(e.points,e.max_points):e.points,points_mode:i?"proposal":"fixed",max_points:i?e.max_points:null,penalty:e.mandatory?e.penalty:0,info:e.info,approval:e.approval,script:s,script_data:s?e.script_data:{},max_rejections:e.max_rejections,pool_time:e.pool_time,claim_timeout:e.claim_timeout,photo:t,photo_hint:t&&e.photo_hint?.trim()||null,reference:t?e.reference:null,show_reference:t&&!!e.reference&&e.show_reference,available_from:e.available_from,deadline:e.deadline,on_deadline:e.deadline&&!t?e.on_deadline:"miss",depends_on:e.depends_on,after_approval:e.after_approval}}_taskFields(e,t,{after:i,board:s,head:a=h}){let r=s==="yes";this._change=t;let d=m=>m.target.value,c=e.info&&!r,{currency:p}=this._view,u=m=>$(m,p),g=m=>this._t("minutes",{n:Math.round(m/60)});return l`<label
        >${this._t("title")}
        <input
          name="title"
          maxlength="100"
          required
          pattern=".*\\S.*"
          .value=${P(e.title)}
          @input=${m=>t({title:d(m)})}
        />
      </label>
      <label
        >${this._t("description")}
        <textarea
          name="description"
          rows="3"
          .value=${P(e.description??"")}
          @input=${m=>t({description:d(m)})}
        ></textarea>
        <small>${this._t("markdown_hint")}</small>
      </label>
      ${this._iconPicker(e.icon,m=>t({icon:m}))} ${a}
      ${this._part("part_duty","mdi:exclamation-thick",e.mandatory?[this._t("yes"),e.penalty&&this._t("or_else",{points:u(-e.penalty)})]:[this._t("no")],l`${this._check("mandatory",e.mandatory,m=>t({mandatory:m}))}
        ${e.mandatory?l`<h4>${this._t("penalty")}</h4>
              ${this._stepper(e.penalty,0,m=>t({penalty:m}))}`:h}`)}
      ${this._part("who_decides",p.icon,c||e.points_mode==="fixed"?[e.points?u(e.points):this._t("none")]:[this._t("proposal"),e.points>0&&this._t("starts_at",{points:u(e.points)}),e.max_points&&this._t("up_to",{points:u(e.max_points)})],l`${c?h:l`<div class="chips two">
            ${["fixed","proposal"].map(m=>this._choice(this._t(m),m===e.points_mode,()=>t({points_mode:m})))}
          </div>`}
      ${c||e.points_mode==="fixed"?this._stepper(e.points,0,m=>t({points:m})):l`<h4>${this._t("start_points")}</h4>
            ${this._stepper(e.points,0,m=>t({points:m}))}
            <small>${this._t("start_points_hint")}</small>
            ${this._number("max_points",e.max_points,m=>t({max_points:m}))}`}`)}
      ${r?h:this._part("part_times","mdi:clock-outline",this._times(e,c,i),this._whenFields(e,t,c,i))}
      ${s==="no"?h:this._part("board","mdi:bulletin-board",[e.pool_time&&this._t("hangs",{time:g(e.pool_time)}),e.claim_timeout&&this._t("time_left",{time:g(e.claim_timeout)})],this._boardFields(e,t),this._t("no_limit"))}
      ${this._part("part_approval","mdi:account-check",[this._t(`approval_${e.approval}`),e.approval==="automatic"&&this._view.scripts.find(({entity_id:m})=>m===e.script)?.name],this._approvalFields(e,t))}
      ${c?h:this._part("part_photo","mdi:camera",e.photo?[this._t("needed"),e.photo_hint?.trim()&&this._t("with_hint"),e.reference&&this._t("with_reference")]:[this._t("not_needed")],l`${this._check("photo",e.photo,m=>t({photo:m}))}
            ${e.photo?l`${this._photoHint(e,t)}${this._reference(e)}`:h}`)}`}_part(e,t,i,s,a=""){return l`<details @invalid=${nn}>
      <summary>
        <ha-icon .icon=${t}></ha-icon>
        <span class="what"
          ><b>${this._t(e)}</b
          ><small>${i.filter(Boolean).join(" · ")||a}</small></span
        >
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="part">${s}</div>
    </details>`}_times(e,t,i){let s=i.filter(({key:r})=>e.depends_on.includes(r)),a=[t&&this._t("info"),e.available_from&&this._t("from",{time:e.available_from.slice(0,5)}),e.deadline&&this._t("until",{time:e.deadline.slice(0,5)}),s.length>0&&this._t("first",{titles:s.map(({title:r})=>r).join(", ")})].filter(r=>typeof r=="string");return a.length?a:[this._t("any_time")]}_whenFields(e,t,i,s){let a=this._t("after");return l`<div class="pair">
        ${this._time("from",e.available_from,r=>t({available_from:r}))}
        ${this._time("until",e.deadline,r=>t({deadline:r}),i?this._t("info_time"):void 0)}
      </div>
      ${this._explain("from","until")}
      ${e.deadline&&(i||!e.photo)?l`<h4>${this._t("on_deadline")}</h4>
            <div class="chips two">
              ${["miss","submit"].map(r=>this._choice(this._t(`deadline_${r}`),r===e.on_deadline,()=>t({on_deadline:r})))}
            </div>`:h}
      ${this._check("info",e.info,r=>t({info:r,on_deadline:r?"submit":"miss"}))}
      ${s.length?l`<div class="head">
              <h4>${a}</h4>
              ${this._helpFor("after",a)}
            </div>
            ${this._explain("after")}
            <div class="chips scroll">
              ${s.map(({key:r,title:d})=>this._choice(d,e.depends_on.includes(r),()=>t({depends_on:M(e.depends_on,r)})))}
            </div>
            ${e.depends_on.length?l`<div class="chips two">
                  ${[!1,!0].map(r=>this._choice(this._t(r?"after_approved":"after_handed_in"),r===e.after_approval,()=>t({after_approval:r})))}
                </div>`:h}`:h}`}_boardFields(e,t){let i=s=>this._number(s,e[s]&&e[s]/60,a=>t({[s]:a&&Math.round(a*60)}),this._t("no_limit"));return l`<div class="head">
        <small>${this._t("board_times_hint")}</small>
        ${this._helpFor("board_times",this._t("board"))}
      </div>
      ${this._explain("board_times")}
      <div class="pair">${i("pool_time")}${i("claim_timeout")}</div>`}_photoHint(e,t){let i=this._t("photo_hint");return l`<div class="field">
        <span class="head"
          ><label for="photo_hint">${i}</label>${this._helpFor("photo_hint",i)}</span
        >
        <input
          id="photo_hint"
          placeholder=${this._t("example_photo_hint")}
          .value=${P(e.photo_hint??"")}
          @input=${s=>t({photo_hint:s.target.value})}
        />
      </div>
      ${this._explain("photo_hint")}`}_approvalFields(e,t){let i=this._t("who_approves");return l`<div class="head">
        <h4>${i}</h4>
        ${this._helpFor("who_approves",i)}
      </div>
      ${this._explain("who_approves")}
      <div class="chips" role="group" aria-label=${i}>
        ${["parent","automatic","none"].map(s=>this._choice(this._t(`approval_${s}`),s===e.approval,()=>t({approval:s})))}
      </div>
      ${e.approval==="automatic"?l`${this._scriptChoice(e,yi,"check_script","own_automation",t)}
            ${this._number("max_rejections",e.max_rejections,s=>t({max_rejections:s}),this._t("no_limit"))}
            <small>${this._t("max_rejections_hint")}</small>`:h}`}_scriptFields(e){let t=this._view.scripts.find(({entity_id:i})=>i===e)?.action;return t&&this.hass.services?.script?.[t]?.fields||{}}_ready(e){return e.approval!=="automatic"||this._complete(e)}_complete({script:e,script_data:t},i=yi){return this._missing=Object.entries(this._scriptFields(e)).filter(([s,{required:a}])=>a&&!(s in t)&&!i.has(s)).map(([s])=>s),this._missing.length?(this.updateComplete.then(()=>{let s=this.renderRoot.querySelector("ha-form"),a=s?.closest("details");a&&(a.open=!0),s?.scrollIntoView({block:"center"})}),!1):!0}_scriptChoice({script:e,script_data:t},i,s,a,r){let{scripts:d}=this._view,c=e&&!d.some(({entity_id:m})=>m===e)?[{entity_id:e,name:e,action:""},...d]:d,p=this._t("script"),u=this._scriptFields(e),g=Object.keys(u).filter(m=>m!=="submission");return l`<div class="field">
        <span class="head"
          ><label for="script">${p}</label>${this._helpFor(s,p)}</span
        >
        <select
          id="script"
          @change=${m=>{let _=m.target.value||null,f=Object.entries(this._scriptFields(_)).map(([x,ie])=>[x,ie.default]);r({script:_,script_data:wi(Object.fromEntries(f))})}}
        >
          <option value="" ?selected=${!e}>${this._t(a)}</option>
          ${c.map(({entity_id:m,name:_})=>l`<option value=${m} ?selected=${m===e}>${_}</option>`)}
        </select>
      </div>
      ${this._explain(s)}
      ${g.length?l`<ha-form
            .hass=${this.hass}
            .data=${t}
            .schema=${g.map(m=>({name:m,required:!!u[m].required&&!i.has(m),selector:u[m].selector??{text:{}}}))}
            .error=${Object.fromEntries(this._missing.filter(m=>!(m in t)).map(m=>[m,this._t("required")]))}
            .computeLabel=${({name:m})=>u[m]?.name||m}
            .computeHelper=${({name:m})=>[u[m]?.description,i.has(m)&&this._t("filled_in")].filter(Boolean).join(" ")}
            @value-changed=${m=>{m.stopPropagation(),r({script_data:wi(m.detail.value)})}}
          ></ha-form>`:h}`}_reference({reference:e,show_reference:t}){let i=this._t("reference");return l`<div class="head">
        <h4>${i}</h4>
        ${this._helpFor("reference",i)}
      </div>
      ${this._explain("reference")}
      <div class="photo" aria-busy=${this._loading}>
        ${e?l`<kinderarbeit-photo
              class="reference"
              .hass=${this.hass}
              .path=${e}
              .alt=${i}
            ></kinderarbeit-photo>`:h}
        <div class="chips">
          <label class="chip"
            ><input type="file" accept="image/*" @change=${this._loadReference} /><ha-icon
              icon="mdi:camera"
            ></ha-icon
            >${this._t("choose_photo")}</label
          >
          ${e?l`<button
                type="button"
                class="chip"
                @click=${()=>this._change?.({reference:null})}
              >
                ${this._t("remove")}
              </button>`:h}
        </div>
      </div>
      ${this._loading?de(this._t("photo_loading")):h}
      ${e?this._check("show_reference",t,s=>this._change?.({show_reference:s})):h}`}async _loadReference(e){let t=e.target,i=t.files?.[0];if(!(!i||this._loading)){this._loading=!0,this._failure=void 0,t.setCustomValidity(this._t("still_loading"));try{let s=await ni(this.hass,i);t.isConnected&&this._change?.({reference:s})}catch{t.isConnected&&(this._failure=this._t("photo_failed"))}finally{this._loading=!1,t.setCustomValidity(""),t.value=""}}}_number(e,t,i,s=""){return l`<label
      >${this._t(e)}
      <input
        class="number"
        type="number"
        inputmode="numeric"
        min="1"
        name=${e}
        placeholder=${s}
        .value=${P(t?.toString()??"")}
        @input=${a=>i(Number(a.target.value)||null)}
      />
    </label>`}};var sn=["cannon","fanfare","level_up","cash_register","applause","magic","chime","none"],on=["paper","stars","currency","fireworks","balloons","none"],an="mdi:clipboard-check-outline",$i="mdi:gift",ki=new Set(["child","device_id","price","purchase_id","quantity","reward","reward_id"]),Si=["new_task","unlocked","reminder","missed","feedback","pool"],rn={name:"",color:null,icon:null,picture:null,person:null,sound:"cannon",confetti:"paper",notify:null,notices:[...Si]},ln={ä:"ae",ö:"oe",ü:"ue",ß:"ss"};function dn(o,n){let e=o.toLowerCase().replace(/[äöüß]/g,i=>ln[i]).normalize("NFD").replace(/[^a-z0-9\s_-]/g,"").trim().replace(/[\s_-]+/g,"_").replace(/^_|_$/g,"")||"x",t=e;for(let i=2;n.some(s=>s.key===t);i++)t=`${e}_${i}`;return t}var Ti=o=>o?.slice(0,5)??"",fe=class extends _e{constructor(){super(...arguments);this._uploading=!1}static{this.properties={..._e.properties,_uploading:{state:!0}}}_deleteLater(e,t,i,s){this._sheet={kind:"delete",title:e,warning:t,action:i,data:s}}async _showLedger(e){this._sheet={kind:"ledger",child:e};let t=await this._call("get_ledger",{device_id:e.device_id,limit:200},!0);t?.response&&this._sheet?.kind==="ledger"&&(this._sheet={kind:"ledger",child:e,...t.response})}_editChild(e){this._sheet={kind:"child",child:e,draft:e??rn}}_openSettings(){this._once(async()=>{try{let{settings:e,users:t,notify_targets:i}=await this.hass.connection.sendMessagePromise({type:"kinderarbeit/get_settings"});this._sheet={kind:"settings",draft:e,users:t,targets:i}}catch(e){A(this,F(e))}})}_saveSettings(e){this._once(async()=>{this._failure=void 0;try{await this.hass.connection.sendMessagePromise({type:"kinderarbeit/save_settings",settings:e}),this._close()}catch(t){this._failure=F(t)}})}async _upload(e){let t=e.target,i=t.files?.[0];if(!i||this._uploading)return;let{child:s}=this._sheet;this._uploading=!0,this._failure=void 0;try{let a=await ti(this.hass,i),r=this._sheet;r?.kind==="child"&&r.child===s&&(this._sheet={...r,draft:{...r.draft,picture:a,icon:null}})}catch{this._sheet&&(this._failure=this._t("photo_failed"))}finally{this._uploading=!1,t.value=""}}_submitSetup(e){if(e.kind==="child"){if(this._uploading)return!0;let{child:t,draft:i}=e,{name:s,person:a,color:r,icon:d,picture:c,sound:p,confetti:u,notify:g,notices:m}=i;this._finish("save_child",{name:s.trim(),color:r,icon:d,picture:c,sound:p,confetti:u,notify:g,notices:m,...t&&{device_id:t.device_id},...a!==(t?.person??null)&&{person:a}})}else if(e.kind==="template"){let{template:t,draft:i}=e;if(!this._ready(i))return!0;this._finish("save_template",{template:t?.key??dn(i.title,this._view.templates),...this._taskData(i),tags:this._withTag(e.tags,e.tag)})}else if(e.kind==="reward"){let{reward:t,draft:i}=e;if(!this._complete(i,ki))return!0;this._finish("save_reward",{...t&&{reward_id:t.id},title:i.title.trim(),description:i.description?.trim()||null,icon:i.icon,price:i.price,max_quantity:i.max_quantity,script:i.script,script_data:i.script_data,approval:i.approval,device_id:this._view.children.filter(({id:s})=>i.children.includes(s)).map(s=>s.device_id)})}else if(e.kind==="settings")this._saveSettings(e.draft);else if(e.kind==="delete")this._finish(e.action,e.data);else return!1;return!0}_add(e,t){return l`<button class="wide" @click=${t}>
      <ha-icon icon="mdi:plus"></ha-icon>${e}
    </button>`}_row(e,t,i,s,a){return l`<button class="task" @click=${a}>
      ${e}<span class="what"><span>${t}</span>${i}</span>${s}<ha-icon
        class="chevron"
        icon="mdi:chevron-right"
      ></ha-icon>
    </button>`}_templates({templates:e}){return l`<p>${this._t("template_hint")}</p>
    ${this._tagFilter(e)}
    ${e.length?l`<div class="tasks list">
          ${b(this._found(e),({key:t})=>t,t=>{let{icon:i,title:s,mandatory:a,points:r,points_mode:d,tags:c}=t,p=[t.available_from&&this._t("from",{time:Ti(t.available_from)}),t.deadline&&this._t("until",{time:Ti(t.deadline)}),d==="proposal"&&this._t("proposal"),t.info&&this._t("info")].filter(Boolean);return this._row(this._icon(i??an,s),s,l`${a||p.length?l`<small
                    >${this._tag(a?"mandatory":null)}${p.join(" · ")}</small
                  >`:h}
              ${c.length?l`<small class="labels"
                    >${c.map(u=>l`<span class="tag label">${u}</span>`)}</small
                  >`:h}`,d==="fixed"&&r?this._amount(r):h,()=>{this._sheet={kind:"template",template:t,draft:t,tags:t.tags,tag:""}})})}
        </div>`:h}
    ${this._add(this._t("add_template"),()=>{let t=this._looking.length===1?this._looking.filter(Boolean):[];this._sheet={kind:"template",draft:ge,tags:t,tag:""}})}`}_rewards({rewards:e,children:t}){return l`<p>${this._t("rewards_hint")}</p>
    ${e.length?l`<div class="tasks list">
          ${b(e,({id:i})=>i,i=>{let s=t.filter(({id:a})=>i.children.includes(a)).map(({name:a})=>a);return this._row(this._icon(i.icon??$i,i.title),i.title,l`<small>${s.join(", ")||this._t("paused")}</small>`,this._amount(C(i.price)),()=>{this._sheet={kind:"reward",reward:i,draft:i}})})}
        </div>`:h}
    ${this._add(this._t("add_reward"),()=>{this._sheet={kind:"reward",draft:{title:"",description:null,icon:$i,price:10,children:t.map(({id:i})=>i),script:null,script_data:{},max_quantity:1,approval:!1}}})}`}_setupForm(e){switch(e.kind){case"child":return this._childForm(e);case"template":return this._templateForm(e);case"reward":return this._rewardForm(e);case"ledger":return this._ledger(e);case"settings":return this._settingsForm(e);case"delete":return[this._t("delete_title",{title:e.title}),l`<p>${e.warning}</p>
            <div class="pair">
              <button type="button" class="wide" @click=${this._close}>
                ${this._t("cancel")}
              </button>
              <button class="solid danger">${this._t("delete")}</button>
            </div>`];default:return}}_deleteButton(e){return l`<button type="button" class="wide danger" @click=${e}>
      <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
    </button>`}_keyHint(e){return e?l`<small class="key">${this._t("key")}: <code>${e}</code></small>`:h}_childForm(e){let{child:t,draft:i}=e,{children:s,persons:a,currency:r,notify_targets:d}=this._view,c=_=>{this._sheet={...e,draft:{...i,..._}}},p=a.find(({entity_id:_})=>_===i.person),u=_=>{let f=a.find(({entity_id:x})=>x===_);c({person:f?.entity_id??null,...f&&(!i.name.trim()||i.name===p?.name)&&{name:f.name},...f&&!i.icon&&(!i.picture||i.picture===p?.picture)&&{picture:f.picture}})},g=s.filter(({id:_})=>_!==t?.id).map(_=>_.person),m=t?O({id:t.id,color:i.color}):i.color;return[t?.name??this._t("add_child"),l`<label
          >${this._t("person")}
          <select
            @change=${_=>u(_.target.value)}
          >
            <option value="" ?selected=${!p}>${this._t("nobody")}</option>
            ${a.filter(({entity_id:_})=>!g.includes(_)).map(({entity_id:_,name:f})=>l`<option value=${_} ?selected=${_===i.person}>${f}</option>`)}
          </select>
          <small>${this._t("person_hint")}</small>
        </label>
        <label
          >${this._t("name")}
          <input
            maxlength="50"
            required
            pattern=".*\\S.*"
            .value=${i.name}
            @input=${_=>c({name:_.target.value})}
          />
        </label>
        <h4>${this._t("picture")}</h4>
        <div class="photo" aria-busy=${this._uploading}>
          ${this._face({...i,id:t?.id??"",name:i.name||"?",color:m})}
          <div class="chips">
            <label class="chip"
              ><input type="file" accept="image/*" @change=${this._upload} /><ha-icon
                icon="mdi:camera"
              ></ha-icon
              >${this._t("choose_photo")}</label
            >
            ${p?.picture&&p.picture!==i.picture?this._option(this._t("from_person"),()=>c({picture:p.picture,icon:null})):h}
            ${i.picture?this._option(this._t("remove"),()=>c({picture:null})):h}
          </div>
        </div>
        ${this._iconPicker(i.icon,_=>c(_?{icon:_,picture:null}:{icon:_}))}
        <h4>${this._t("color")}</h4>
        <div class="colors">
          ${bt.map(_=>l`<button
              type="button"
              style="background: ${_}"
              aria-label=${_}
              aria-pressed=${_===m}
              @click=${()=>c({color:_})}
            ></button>`)}
          <input
            type="color"
            aria-label=${this._t("own_color")}
            .value=${m??"#6b7280"}
            @change=${_=>c({color:_.target.value})}
          />
        </div>
        <h4>${this._t("sound")}</h4>
        <div class="chips">
          ${sn.map(_=>this._choice(this._t(`sound_${_}`),_===i.sound,()=>{te(_),c({sound:_})}))}
        </div>
        <h4>${this._t("confetti")}</h4>
        <div class="chips confetti">
          ${on.map(_=>this._choice(_==="currency"?l`<ha-icon .icon=${r.icon}></ha-icon>${this._t("confetti_currency")}`:this._t(`confetti_${_}`),_===i.confetti,()=>{let f=this.renderRoot.querySelector(".confetti"),x=f.querySelector("ha-icon");_!=="none"&&Le(_,f,Ve(x)),c({confetti:_})}))}
        </div>
        <label
          >${this._t("notify")}
          <select
            @change=${_=>c({notify:_.target.value||null})}
          >
            <option value="" ?selected=${!i.notify}>${this._t("no_notifications")}</option>
            ${[...new Set([...t?.notify?[t.notify]:[],...d])].map(_=>l`<option value=${_} ?selected=${_===i.notify}>
                  ${_}
                </option>`)}
          </select>
        </label>
        ${i.notify?l`<div class="chips" role="group" aria-label=${this._t("notify")}>
              ${Si.map(_=>this._choice(this._t(`notice_${_}`),i.notices.includes(_),()=>c({notices:M(i.notices,_)})))}
            </div>`:h}
        <button class="solid" ?disabled=${this._uploading}>${this._t("save")}</button>
        ${t?l`<button type="button" class="wide" @click=${()=>this._showLedger(t)}>
                <ha-icon icon="mdi:format-list-bulleted"></ha-icon>${this._t("ledger")}
              </button>
              ${this._deleteButton(()=>this._deleteLater(t.name,this._t("delete_child",{name:t.name}),"delete_child",{device_id:t.device_id}))}`:h}`]}_option(e,t){return l`<button type="button" class="chip" @click=${t}>${e}</button>`}_ledger(e){let{child:t,balance:i,entries:s}=e,a=this._view.currency.name;return[this._t("ledger_of",{points:a,name:t.name}),s?l`<div class="total">
              <span>${this._t("balance_now")}</span>
              <span class="balance ${i<0?"debt":""}"
                >${this._amount(C(i))}</span
              >
            </div>
            ${s.length?l`<div class="tasks">${s.map(r=>this._booking(r))}</div>`:l`<p>${this._t("nothing_yet")}</p>`}`:l`<p>${this._t("loading")}</p>`]}_booking({points:e,kind:t,created_at:i,title:s,reason:a}){let r=t==="manual"&&e<0?this._t("deduction"):this._t(`booking_${t}`),d=s??a??r,c=[H(this.hass,i),d!==r&&t!=="task"&&r,s&&a];return l`<div class="task">
      <span class="what"
        ><span>${d}</span><small>${c.filter(Boolean).join(" · ")}</small></span
      >
      <span class=${e<0?"minus":""}>${this._amount(j(e))}</span>
    </div>`}_withTag(e,t){let i=t.trim();if(!i)return e;let s=a=>a.toLowerCase()===i.toLowerCase();return e.some(s)?e:[...e,tt(this._view.templates).find(s)??i]}_tagFields(e){let{tags:t,tag:i}=e,s=tt(this._view.templates),a=()=>{this._sheet={...e,tags:this._withTag(t,i),tag:""}};return l`<h4>${this._t("tags")}</h4>
      <div class="chips tags">
        ${[...s,...t.filter(r=>!s.includes(r))].map(r=>this._choice(r,t.includes(r),()=>{this._sheet={...e,tags:M(t,r)}}))}
      </div>
      <div class="field new-tag">
        <input
          maxlength="40"
          enterkeyhint="done"
          aria-label=${this._t("new_tag")}
          placeholder=${this._t("new_tag")}
          .value=${P(i)}
          @input=${r=>{this._sheet={...e,tag:r.target.value}}}
          @keydown=${r=>{r.key!=="Enter"||r.isComposing||(r.preventDefault(),a())}}
        />
        <button
          type="button"
          class="chip"
          aria-label=${this._t("add_tag")}
          ?disabled=${!i.trim()}
          @click=${a}
        >
          <ha-icon icon="mdi:plus"></ha-icon>
        </button>
      </div>`}_templateForm(e){let{template:t,draft:i}=e,s=r=>{this._sheet={...e,draft:{...i,...r}}},a=this._view.templates.filter(({key:r})=>r!==t?.key);return[t?.title??this._t("add_template"),l`${this._taskFields(i,s,{after:a,board:"maybe",head:this._tagFields(e)})}
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(t?.key)}
        ${t?l`<small>${this._t("key_update")}</small>`:h}
        ${t?l`<button
              type="button"
              class="wide"
              @click=${()=>this._useTemplate(t.key,i)}
            >
              <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("use_template")}
            </button>`:h}
        ${t?this._deleteButton(()=>this._deleteLater(t.title,this._t("delete_template"),"delete_template",{template:t.key})):h}`]}_rewardForm(e){let{reward:t,draft:i}=e,{children:s}=this._view,a=d=>{this._sheet={...e,draft:{...i,...d}}},r=d=>d.target.value;return[t?.title??this._t("add_reward"),l`<label
          >${this._t("reward_name")}
          <input
            name="title"
            maxlength="100"
            required
            pattern=".*\\S.*"
            .value=${i.title}
            @input=${d=>a({title:r(d)})}
          />
        </label>
        <label
          >${this._t("description")}
          <input
            name="description"
            .value=${i.description??""}
            @input=${d=>a({description:r(d)})}
          />
        </label>
        ${this._iconPicker(i.icon,d=>a({icon:d}))}
        <h4>${this._t("price")}</h4>
        ${this._stepper(i.price,1,d=>a({price:d}))}
        <div class="head">
          <h4>${this._t("max_quantity")}</h4>
          ${this._helpFor("max_quantity",this._t("max_quantity"))}
        </div>
        ${this._explain("max_quantity")}
        ${this._stepper(i.max_quantity,1,d=>a({max_quantity:d}),{max:100,label:this._t("max_quantity")})}
        <h4>${this._t("for_whom")}</h4>
        <div class="chips">
          ${s.map(d=>this._choice(l`${this._face(d)}${d.name}`,i.children.includes(d.id),()=>a({children:M(i.children,d.id)})))}
        </div>
        ${i.children.length?h:l`<small>${this._t("paused")}</small>`}
        ${this._scriptChoice(i,ki,"script","no_script",a)}
        ${this._check("reward_approval",i.approval,d=>a({approval:d}))}
        <button class="solid">${this._t("save")}</button>
        ${t?this._deleteButton(()=>this._deleteLater(t.title,this._t("delete_reward"),"delete_reward",{reward_id:t.id})):h}`]}_settingsForm(e){let{draft:t,users:i,targets:s}=e,a=p=>{this._sheet={...e,draft:{...t,...p}}},r=p=>p.target.value,d=this.hass.user?.id,c=(p,u,g)=>l`<h4>${this._t(`set_${p}`)}</h4>
        ${this._stepper(t[p],u,m=>a({[p]:m}),{max:g,label:this._t(`set_${p}`)})}
        <small>${this._t(`set_${p}_hint`)}</small>`;return[this._t("settings"),l`<label
          >${this._t("currency_name")}
          <input
            maxlength="30"
            required
            pattern=".*\\S.*"
            .value=${t.currency_name}
            @input=${p=>a({currency_name:r(p)})}
          />
        </label>
        <label
          >${this._t("currency_singular")}
          <input
            maxlength="30"
            .value=${t.currency_singular}
            @input=${p=>a({currency_singular:r(p)})}
          />
          <small>${this._t("currency_singular_hint")}</small>
        </label>
        ${this._iconPicker(t.currency_icon,p=>a({currency_icon:p??"mdi:star"}))}
        <h4>${this._t("set_parents")}</h4>
        ${i.length?l`<div class="chips">
              ${i.map(({id:p,name:u})=>this._choice(u,t.parents.includes(p),()=>{p!==d&&a({parents:M(t.parents,p)})}))}
            </div>`:h}
        <small>${this._t(i.length?"set_parents_hint":"set_parents_none")}</small>
        <h4>${this._t("parents_notify")}</h4>
        <div class="chips scroll">
          ${[...new Set([...t.parents_notify,...s])].map(p=>this._choice(p,t.parents_notify.includes(p),()=>a({parents_notify:M(t.parents_notify,p)})))}
        </div>
        <small>${this._t("parents_notify_hint")}</small>
        ${t.parents_notify.length?l`${this._check("parents_missed",t.parents_missed,p=>a({parents_missed:p}))}
            ${this._check("parents_pool",t.parents_pool,p=>a({parents_pool:p}))}`:h}
        ${c("reminder",0,1440)} ${c("pool_limit",1,20)}
        ${c("photo_days",1,30)}
        <button class="solid">${this._t("save")}</button>`]}};var V="pool",Ai="mdi:clipboard-check-outline",St=8,it=class extends fe{constructor(){super(["_page","_open","_logOpen","_shown","_changed","_comments","_looking"]);this._command="kinderarbeit/subscribe_parent";this._page="home";this._left=0;this._logOpen=!1;this._shown=St;this._changed={};this._comments={}}static{this.styles=[Qe,vi,Re]}static{this.properties={...fe.properties,_page:{state:!0},_open:{state:!0},_logOpen:{state:!0},_shown:{state:!0},_changed:{state:!0},_comments:{state:!0}}}async _go(e){this._page==="home"&&(this._left=window.scrollY),this._page=e,await this.updateComplete,e==="home"?window.scrollTo(0,this._left):this.getBoundingClientRect().top<0&&this.scrollIntoView()}_approve(e){this._once(async()=>{for(let{id:t,points:i}of e){let s=this._changed[t];if(s===void 0&&i===null){A(this,this._t("points_missing"));continue}await this._call("approve_submission",{submission_id:t,...s!==void 0&&{points:s},...this._comments[t]?.trim()&&{reason:this._comments[t].trim()}})}})}_reject(e,t,{work:i,deadline:s,canRepeat:a,revoke:r}){let d=!!s&&Date.parse(s)<=Date.now();this._sheet={kind:"reject",id:e,title:t,work:i,revoke:r,canRepeat:a,late:d,final:!1}}_tickOff(e){this._once(async()=>{let t=await this._call("submit_task",{task_id:e.id,...e.points_mode==="proposal"&&{points:e.points}},!0);t?.response&&(t.response.status==="pending"&&await this._call("approve_submission",{submission_id:t.response.id}),this._close())})}_delete(e){this._once(async()=>{await this._call("delete_task",{task_id:e.id})&&(this._close(),A(this,this._t("deleted",{title:e.title})))})}_shared(e){let[t,...i]=this._view.children.filter(s=>e.includes(s.device_id)).map(s=>new Map(s.tasks.filter(a=>a.lock_reason!=="missed").map(a=>[a.template??a.id,a.title])));return[...t??[]].filter(([s])=>i.every(a=>a.has(s))).map(([s,a])=>({key:s,title:a}))}_create(e){let{targets:t,template:i,draft:s,notify:a}=e;if(!t.length){this._failure=this._t("choose_target");return}if(!this._ready(s))return;let r=t.includes(V),d=r?[]:this._shared(t).map(({key:p})=>p),c=t.length===1?this._view.children.find(p=>p.device_id===t[0])?.tasks:void 0;this._once(async()=>{(await this._call("create_task",{...this._taskData({...s,info:s.info&&!r,...r?{available_from:null,deadline:null}:{pool_time:null,claim_timeout:null},depends_on:s.depends_on.filter(u=>d.includes(u)).map(u=>c?.find(g=>g.template===u)?.id??u)}),...i&&{template:i,update_existing:!1},notify:a,...r?{pool:r}:{device_id:t}},!0))?.response&&(this._close(),A(this,this._t("created",{titles:s.title})))})}_submitSheet(e){e.preventDefault();let t=this._sheet;if(this._submitSetup(t))return;let i=new FormData(e.target),s=r=>String(i.get(r)??"").trim(),a=(r,d=r)=>s(r)&&{[d]:s(r)};t.kind==="points"?this._finish("add_points",{device_id:t.kid.device_id,points:t.take?-t.points:t.points,reason:s("reason")}):t.kind==="reject"?this._finish("reject_submission",{submission_id:t.id,...a("reason"),...a("deadline","new_deadline"),...t.final&&{final:!0}}):t.kind==="photo"?this._close():t.kind==="refund"?this._finish("refund_purchase",{purchase_id:t.id,...a("reason")}):t.kind==="new"?this._create(t):t.kind==="task"&&this._finish("update_task",{task_id:t.task.id,deadline:s("deadline")})}_content(e){return this._page==="home"?this._home(e):l`<header>
        <button aria-label=${this._t("back")} @click=${()=>this._go("home")}>
          <ha-icon icon="mdi:arrow-left"></ha-icon>
        </button>
        <h2>${this._t(this._page)}</h2>
      </header>
      <section>
        ${this._page==="templates"?this._templates(e):this._rewards(e)}
      </section>`}_home(e){let t=e.approvals.filter(s=>s.asked),i=t.length+e.purchases.length;return l`<header>
        <ha-icon icon="mdi:shield-account"></ha-icon>
        <h2>${this._t("parents")}</h2>
        ${i?l`<span class="count">${i}</span>`:h}
        <button aria-label=${this._t("settings")} @click=${this._openSettings}>
          <ha-icon icon="mdi:cog"></ha-icon>
        </button>
      </header>
      <section class="urgent">
        ${i?h:l`<p class="calm">
              <ha-icon icon="mdi:check-circle"></ha-icon>${this._t("nothing_to_do")}
            </p>`}
        ${b(t,({id:s})=>s,s=>this._approval(s))}
        ${t.length>1?l`<button class="wide" @click=${()=>this._approve(t)}>
              <ha-icon icon="mdi:check-all"></ha-icon>${this._t("approve_all",{n:t.length})}
            </button>`:h}
        ${b(e.purchases,({id:s})=>s,s=>this._purchase(s))}
        ${b(e.approvals.filter(s=>!s.asked),({id:s})=>s,s=>this._approval(s))}
      </section>
      <section>
        <h3>${this._t("children")}</h3>
        ${e.children.length?b(e.children,({id:s})=>s,s=>this._kid(s)):l`<p>${this._t("no_children_yet")}</p>`}
        ${this._add(this._t("add_child"),()=>this._editChild())}
        ${e.children.length?l`${this._board(e.pool)}
              <button class="solid" @click=${this._newTask}>
                <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
              </button>`:h}
        <div class="pair">
          <button class="wide" @click=${()=>this._go("templates")}>
            <ha-icon icon="mdi:content-copy"></ha-icon>${this._t("templates")}
          </button>
          <button class="wide" @click=${()=>this._go("rewards")}>
            <ha-icon icon="mdi:storefront"></ha-icon>${this._t("rewards")}
          </button>
        </div>
      </section>
      <section>
        <button
          class="fold"
          aria-expanded=${this._logOpen}
          @click=${()=>{this._logOpen=!this._logOpen,this._shown=St}}
        >
          <h3>${this._t("log")}</h3>
          <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
        </button>
        ${this._logOpen?e.log.length?this._log(e.log):l`<p>${this._t("nothing_yet")}</p>`:h}
      </section>
`}_kidOf(e){return this._view.children.find(t=>t.id===e)}_tint(e){return e?S({"--kid":O(e)}):h}_approval(e){let{id:t,title:i,text:s,photo:a,points:r,proposed:d,automatic:c,at:p}=e,u=this._kidOf(e.child_id),g=this._changed[t]??r,m=this._comments[t],_=x=>{let{[t]:ie,...Et}=this._comments;this._comments=x===void 0?Et:{...Et,[t]:x}},f=[u?.name,H(this.hass,p),c&&this._t("by_deadline"),e.rejections>0&&this._t("refused_before",{n:e.rejections}),r!==null&&(d?this._t("suggested",{n:r}):g!==r&&this._t("original_points",{n:r}))].filter(Boolean);return l`<article style=${this._tint(u)}>
      ${this._face(u)}
      <div class="what">
        <b>${i}</b>
        <small>${this._tag(e.kind)}${f.join(" · ")}</small>
        ${e.asked?h:l`<small
              ><span class="tag robot"
                ><ha-icon icon="mdi:timer-sand"></ha-icon>${this._t("waits_automation")}</span
              ></small
            >`}
        ${s?l`<q>${s}</q>`:h}
        ${e.doubt?l`<p class="doubt"
              ><ha-icon icon="mdi:robot"></ha-icon><span>${e.doubt}</span></p
            >`:h}
      </div>
      <button
        class="say"
        aria-label="${this._t("comment")}: ${i}"
        aria-expanded=${m!==void 0}
        @click=${()=>{_(m===void 0?"":void 0),m===void 0&&this.updateComplete.then(()=>this.renderRoot.querySelector(`[id="comment-${t}"]`)?.focus())}}
      >
        <ha-icon icon="mdi:comment-text-outline"></ha-icon>
      </button>
      ${a?l`<button
            class="proof"
            aria-label=${this._t("photo_of",{title:i})}
            @click=${()=>this._showPhoto(i,a)}
          >
            <kinderarbeit-photo .hass=${this.hass} .path=${a}></kinderarbeit-photo>
          </button>`:h}
      ${m===void 0?h:l`<input
            class="comment"
            id="comment-${t}"
            maxlength="200"
            aria-label=${this._t("comment")}
            placeholder=${this._t("comment")}
            .value=${P(m)}
            @input=${x=>_(x.target.value)}
          />`}
      <div class="decide">
        ${this._stepper(g??0,0,x=>{this._changed={...this._changed,[t]:x}})}
        <button
          class="no"
          aria-label="${this._t("reject")}: ${i}"
          @click=${()=>this._reject(t,i,{work:e.kind,deadline:e.deadline,canRepeat:e.can_repeat,revoke:!1})}
        >
          <ha-icon icon="mdi:close-thick"></ha-icon>
        </button>
        <button
          class="yes"
          aria-label="${this._t("approve")}: ${i}"
          @click=${()=>this._approve([e])}
        >
          <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("approve")}
        </button>
      </div>
    </article>`}_showPhoto(e,t){this._sheet={kind:"photo",title:e,path:t}}_purchase({id:e,child_id:t,title:i,icon:s,price:a,status:r,failed:d,at:c}){let p=this._kidOf(t),u=r==="pending",g=_=>{this._once(()=>this._call(_,{purchase_id:e}))},m=this._t(u?"reject":"refund");return l`<article style=${this._tint(p)}>
      ${this._face(p)}
      <div class="what">
        <b>${i}</b>
        <small
          ><span class="tag"
            ><ha-icon .icon=${s??"mdi:shopping"}></ha-icon>${this._t("shop")}</span
          >${[p?.name,H(this.hass,c)].filter(Boolean).join(" · ")}</small
        >
        <small
          >${this._t(d?"script_failed":u?"wants_to_buy":"bought_this")}</small
        >
      </div>
      ${this._amount(a)}
      <div class="decide">
        <button
          class="no"
          title=${m}
          aria-label="${m}: ${i}"
          @click=${()=>{this._sheet={kind:"refund",id:e,title:i,price:a,kid:p,pending:u}}}
        >
          <ha-icon .icon=${u?"mdi:close-thick":"mdi:undo-variant"}></ha-icon>
        </button>
        <button
          class="yes"
          aria-label="${this._t(u?"approve":"redeemed")}: ${i}"
          @click=${()=>g(u?"approve_purchase":"redeem_purchase")}
        >
          <ha-icon icon="mdi:check-bold"></ha-icon>${this._t(u?"approve":"redeemed")}
        </button>
      </div>
    </article>`}_toggle(e){this._open=this._open===e?void 0:e}_kid(e){let t=this._open===e.id;return l`<div class="kid" style=${S({"--kid":O(e)})}>
      <div class="row colored">
        ${this._face(e)}
        <span class="what">
          <span class="name"
            ><b>${e.name}</b
            ><button
              class="edit"
              aria-label=${this._t("edit_child",{name:e.name})}
              @click=${()=>this._editChild(e)}
            >
              <ha-icon icon="mdi:pencil"></ha-icon></button
          ></span>
          <small>${gt(this._t,e.progress)||this._t("no_tasks")}</small>
          ${De(this._t,e.progress)}
        </span>
        <span class=${w({balance:!0,debt:e.balance<0})}
          >${this._amount(C(e.balance))}</span
        >
        <button
          class="open"
          aria-label=${e.name}
          aria-expanded=${t}
          @click=${()=>this._toggle(e.id)}
        >
          <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
        </button>
      </div>
      ${t?this._tasks(e.tasks,e):h}
      <div class="controls">
        <button
          @click=${()=>{this._sheet={kind:"points",kid:e,points:1,take:!1}}}
        >
          <ha-icon icon="mdi:plus-minus-variant"></ha-icon>${this._view.currency.name}
        </button>
      </div>
    </div>`}_useTemplate(e,t){this._newTask(),this._sheet={...this._sheet,template:e,draft:t}}_newTask(){let{children:e}=this._view;this._sheet={kind:"new",targets:e.length===1?[e[0].device_id]:[],draft:ge,notify:!0}}_board(e){let t=this._open===V;return l`<div class="kid board">
      <button
        class="row colored"
        aria-expanded=${t}
        ?disabled=${!e.length}
        @click=${()=>this._toggle(V)}
      >
        ${this._face()}
        <span class="what"><b>${this._t("board")}</b></span>
        <span class="balance">${e.length}</span>
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${t?this._tasks(e):h}
    </div>`}_tasks(e,t){return e.length?l`<div class="tasks">
      ${b(e,({id:i})=>i,i=>l`<button
          class=${w({task:!0,off:!!i.lock_reason})}
          @click=${()=>{this._sheet={kind:"task",task:i,kid:t}}}
        >
          ${this._icon(i.icon??Ai,i.title)}
          <span class="what">
            <span>${i.title}</span>
            ${this._facts(i,t)}
          </span>
          ${i.points?this._amount(i.points_mode==="proposal"?`${i.points}?`:i.points):h}
        </button>`)}
    </div>`:l`<p class="tasks">${this._t("all_done")}</p>`}_facts(e,t){let i=d=>H(this.hass,d),s=[e.lock_reason==="missed"&&this._t("missed"),e.lock_reason==="dependencies"&&this._t("first",{titles:e.waits_for.join(", ")}),e.lock_reason==="not_yet_available"&&this._t("from",{time:i(e.available_from)}),e.deadline&&e.lock_reason!=="missed"&&this._t("until",{time:i(e.deadline)}),e.pool_until&&!t&&this._t("until",{time:i(e.pool_until)})].filter(Boolean),a=e.kind==="pool"&&!t?h:this._tag(e.kind),r=e.info?l`<span class="tag"
          ><ha-icon icon="mdi:bullseye-arrow"></ha-icon>${this._t("info")}</span
        >`:h;return s.length||r!==h||a!==h?l`<small>${a}${r}${s.join(" · ")}</small>`:h}_log(e){let t=this.hass,i=e.slice(0,this._shown);return l`${b(i,({id:s})=>s,(s,a)=>l`${a&&he(t,s.at,i[a-1].at)?h:l`<h4>${pe(t,this._t,s.at)}</h4>`}${this._line(s)}`)}
    ${e.length>i.length?l`<button
          class="wide"
          @click=${()=>{this._shown+=3*St}}
        >
          ${this._t("show_more")}
        </button>`:h}`}_line(e){let t=this._kidOf(e.child_id),i=this._t(e.points<0?"deduction":"bonus"),s=e.again===null?void 0:this._t(e.again?"given_back":"refused"),a=e.note?this._t("feedback"):void 0,r={task:a,request:a,manual:e.title?i:void 0,penalty:this._t("missed"),missed:this._t("missed"),reversal:[this._t("taken_back"),s].filter(Boolean).join(", "),rejected:s??this._t("rejected"),purchase:this._t("purchase"),refund:this._t("refunded")}[e.type],d={task:"mdi:check-bold",request:"mdi:check-bold",manual:e.points<0?"mdi:minus-thick":"mdi:gift",penalty:"mdi:clock-alert",missed:"mdi:clock-alert",reversal:"mdi:undo-variant",rejected:e.again?"mdi:replay":"mdi:close-thick",purchase:"mdi:shopping",refund:"mdi:undo-variant"}[e.type],{purchase_id:c,title:p}=e,g=e.type==="purchase"||["task","request","manual"].includes(e.type)&&e.points>=0?"good":e.again?"back":"bad",m=[r,e.note].filter(Boolean).join(": ");return l`<div class="line" style=${this._tint(t)}>
      <span class="type ${g}"
        ><ha-icon .icon=${d}></ha-icon
      ></span>
      <span class="what">
        <span>${e.title??i}</span>
        <small class="facts"
          >${this._tag(e.kind)}<span
            >${[t?.name,ue(this.hass,e.at)].filter(Boolean).join(" · ")}</span
          >${e.actor?this._actor(e.actor,t):h}</small
        >
        ${m?l`<small>${m}</small>`:h}
      </span>
      ${e.points?l`<span class=${w({minus:e.points<0})}
            >${this._amount(j(e.points))}</span
          >`:h}
      ${e.photo?l`<button
            class="undo"
            aria-label=${this._t("photo_of",{title:p??""})}
            title=${this._t("photo_of",{title:p??""})}
            @click=${()=>this._showPhoto(p??"",e.photo)}
          >
            <ha-icon icon="mdi:image"></ha-icon>
          </button>`:h}
      ${e.submission_id?l`<button
            class="undo"
            aria-label="${this._t("revoke")}: ${e.title}"
            title=${this._t("revoke")}
            @click=${()=>this._reject(e.submission_id,e.title??"",{work:e.kind,deadline:e.deadline,canRepeat:e.can_repeat,revoke:!0})}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:h}
      ${c&&e.status!=="refunded"?l`<button
            class="undo"
            aria-label="${this._t("refund")}: ${p}"
            title=${this._t("refund")}
            @click=${()=>{this._sheet={kind:"refund",id:c,title:p??"",price:-e.points,kid:t,pending:e.status==="pending"}}}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`:h}
    </div>`}_actor(e,t){let i=e.type==="user",s=e.name??this._t(i?"someone":e.type),a=i?this._face({...e,name:s}):l`<ha-icon
          .icon=${e.type==="time"?"mdi:clock-outline":"mdi:robot"}
        ></ha-icon>`,r=i&&e.id===t?.id;return l`<span class="actor" role="img" aria-label=${this._t("by",{name:s})}
      >${a}${r?h:s}</span
    >`}_form(e){return this._setupForm(e)??this._workForm(e)}_workForm(e){switch(e.kind){case"points":return this._pointsForm(e);case"new":return this._newForm(e);case"task":return this._taskForm(e);case"photo":return[e.title,l`<kinderarbeit-photo
            class="full"
            .hass=${this.hass}
            .path=${e.path}
            .alt=${this._t("photo_of",{title:e.title})}
          ></kinderarbeit-photo>`];case"refund":return this._refundForm(e);default:return this._rejectForm(e)}}_pointsForm(e){let t=i=>{this._sheet={...e,...i}};return[this._t("points_for",{points:this._view.currency.name,name:e.kid.name}),l`<div class="chips two">
          ${this._choice(this._t("give"),!e.take,()=>t({take:!1}))}
          ${this._choice(this._t("take_away"),e.take,()=>t({take:!0}))}
        </div>
        ${this._stepper(e.points,1,i=>t({points:i}))}
        <div class="chips">
          ${[1,5,10,20].map(i=>this._choice(i,i===e.points,()=>t({points:i})))}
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
          ${this._amount(j(e.take?-e.points:e.points))}
        </button>`]}_newForm(e){let{children:t,templates:i}=this._view,{targets:s,draft:a}=e,r=c=>{this._failure=void 0,this._sheet={...e,...c}},d=s.filter(c=>c!==V);return[this._t("task_for"),l`<div class="chips" role="group" aria-label=${this._t("whom")}>
          ${t.map(c=>this._choice(l`${this._face(c)}${c.name}`,s.includes(c.device_id),()=>r({targets:M(d,c.device_id)})))}
          ${this._choice(l`${this._face()}${this._t("board")}`,s.includes(V),()=>r({targets:s.includes(V)?[]:[V]}))}
        </div>
        ${i.length?l`<h4>${this._t("from_template")}</h4>
              ${this._tagFilter(i)}
              <div class="chips scroll">
                ${this._found(i).map(({key:c,tags:p,...u})=>{let g=c===e.template;return this._choice(l`<ha-icon .icon=${u.icon??Ai}></ha-icon>${u.title}`,g,()=>r(g?{template:void 0,draft:ge}:{template:c,draft:u}))})}
              </div>`:h}
        ${this._taskFields(a,c=>r({draft:{...a,...c}}),{after:this._shared(s),board:s.includes(V)?"yes":"no"})}
        ${this._check("notify_child",e.notify,c=>r({notify:c}))}
        <button class="solid">${this._t("create")}</button>`]}_taskForm(e){let{task:t,kid:i,notify:s=!0}=e,a=t.lock_reason==="missed",r=this._view.children.filter(c=>c.id!==i?.id),d=c=>this._finish("assign_task",{task_id:t.id,notify:s,...c});return[t.title,l`${t.description?Ke(t.description):h}
        ${this._facts(t,i)}
        ${a?l`<label
                >${this._t("again_until")}<input type="time" name="deadline" required
              /></label>
              <button class="solid">${this._t("reopen")}</button>`:l`${i&&!t.lock_reason&&!t.info?l`<button
                    type="button"
                    class="solid"
                    @click=${()=>this._tickOff(t)}
                  >
                    <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("tick_off")}
                  </button>`:h}
              <h4>${this._t("assign")}</h4>
              <div class="chips">
                ${r.map(c=>l`<button
                    type="button"
                    class="chip"
                    @click=${()=>d({device_id:c.device_id})}
                  >
                    ${this._face(c)}${c.name}
                  </button>`)}
                ${i?l`<button
                      type="button"
                      class="chip"
                      @click=${()=>d({pool:!0})}
                    >
                      ${this._face()}${this._t("board")}
                    </button>`:h}
              </div>
              ${this._check("notify_child",s,c=>{this._sheet={...e,notify:c}})}`}
        <button type="button" class="wide danger" @click=${()=>this._delete(t)}>
          <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
        </button>`]}_refundForm(e){let{title:t,price:i,kid:s,pending:a}=e;return[this._t(a?"reject_final_title":"refund_title",{title:t}),l`<p>
          ${this._t("refund_hint",{name:s?.name??"",n:$(i,this._view.currency)})}
        </p>
        <label>${this._t("reason")}<input name="reason" maxlength="200" /></label>
        <button class="solid danger">${this._t(a?"reject":"refund")}</button>`]}_rejectForm(e){let t=c=>l`<button
        type="button"
        class="chip"
        @click=${()=>{this.renderRoot.querySelector("[name=reason]").value=c}}
      >
        ${c}
      </button>`,i=e.work==="extra",s=e.canRepeat&&!e.final,a=c=>{this._sheet={...e,final:c}},r=i?s?["say_more","too_many"]:["goes_without_saying","not_agreed"]:s?["not_good","do_again"]:["not_done","too_long"],d=s?"give_back_to_child":e.revoke?"revoke":"reject";return[this._t(s?"reject_title":"reject_final_title",{title:e.title}),l`${e.canRepeat?l`<div class="chips two">
              ${this._choice(this._t(i?"rework":"back_to_child"),s,()=>a(!1))}
              ${this._choice(this._t("no_second_try"),!s,()=>a(!0))}
            </div>`:h}
        <label
          >${this._t(s?i?"rework_why":"reject_why":"reason")}<input name="reason" maxlength="200" />
        </label>
        <div class="chips">
          ${r.map(c=>t(this._t(c)))}
        </div>
        ${s&&!i?l`<label
              >${this._t(e.late?"deadline_needed":"again_until")}
              <input type="time" name="deadline" ?required=${e.late} />
            </label>`:h}
        ${e.canRepeat&&!s&&!i?l`<small>${this._t("final_hint")}</small>`:h}
        <button class=${s?"solid":"solid danger"}>${this._t(d)}</button>`]}};var At=navigator.language.startsWith("de");customElements.get("kinderarbeit-child-card-editor")||customElements.define("kinderarbeit-child-card-editor",Je);customElements.get("kinderarbeit-photo")||customElements.define("kinderarbeit-photo",Pe);customElements.get("kinderarbeit-countdown")||customElements.define("kinderarbeit-countdown",Ae);vt({type:"kinderarbeit-child-card",name:"Kinderarbeit",description:At?"Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag.":"A child's punch card: tasks, notice board and the day.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},Ze);vt({type:"kinderarbeit-parent-card",name:At?"Kinderarbeit für Eltern":"Kinderarbeit for parents",description:At?"Freigaben, Kinder, Aufgaben, Vorlagen, Shop und Einstellungen.":"Approvals, children, tasks, templates, shop and settings.",preview:!0,documentationURL:"https://github.com/1cekid/ha-kinderarbeit"},it);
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
lit-html/directives/live.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
