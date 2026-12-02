import{Y as ve,bn as Le,aA as Fe,a2 as X,o as r,e as h,V as w,L as d,x as L,ak as H,j as g,t as y,aH as xe,aD as Ve,$ as Ke,a0 as Me,Z as Te,ac as U,a6 as De,aI as Ae,a8 as Ee,aJ as te,aK as ie,a5 as Pe,ag as ze,ad as Re,ae as $e,af as He,ah as re,ai as Be,aL as j,aM as Ge,aN as Ue,aP as je,aQ as W,q as A,aj as Ne,f as c,F as N,g as P,v as pe,k,s as T,n as E,T as qe,an as Je,am as We,B as Ye,A as Qe,I as Ze,J as le,R as Xe,r as F,d as _e,ax as et,u as tt,b as it,p as nt,h as o,_ as Z,aT as lt,P as st,l as ot,U as at}from"./index-gW7pi2Sa.js";import{a as rt,c as dt,d as ut,e as ct,b as pt,C as ht,O as ft,s as de}from"./index-DyXoCv29.js";import{s as mt}from"./index-DQCq8uDn.js";import{s as ge,a as bt}from"./index-C1zgMywM.js";import{_ as vt}from"./AppDataTable.vue_vue_type_script_setup_true_lang-3MXFhdIi.js";import{_ as gt}from"./AppForm.vue_vue_type_script_setup_true_lang-BmmAB7tV.js";import{r as ne}from"./record.service-CG3IhgsP.js";import{u as yt}from"./useToast-IQJ-QfWb.js";import{u as Ot}from"./useConfirm-BMrrkSfP.js";import{e as It}from"./export-BblXOGSb.js";var kt=`
    .p-chip {
        display: inline-flex;
        align-items: center;
        background: dt('chip.background');
        color: dt('chip.color');
        border-radius: dt('chip.border.radius');
        padding-block: dt('chip.padding.y');
        padding-inline: dt('chip.padding.x');
        gap: dt('chip.gap');
    }

    .p-chip-icon {
        color: dt('chip.icon.color');
        font-size: dt('chip.icon.size');
        width: dt('chip.icon.size');
        height: dt('chip.icon.size');
    }

    .p-chip-image {
        border-radius: 50%;
        width: dt('chip.image.width');
        height: dt('chip.image.height');
        margin-inline-start: calc(-1 * dt('chip.padding.y'));
    }

    .p-chip:has(.p-chip-remove-icon) {
        padding-inline-end: dt('chip.padding.y');
    }

    .p-chip:has(.p-chip-image) {
        padding-block-start: calc(dt('chip.padding.y') / 2);
        padding-block-end: calc(dt('chip.padding.y') / 2);
    }

    .p-chip-remove-icon {
        cursor: pointer;
        font-size: dt('chip.remove.icon.size');
        width: dt('chip.remove.icon.size');
        height: dt('chip.remove.icon.size');
        color: dt('chip.remove.icon.color');
        border-radius: 50%;
        transition:
            outline-color dt('chip.transition.duration'),
            box-shadow dt('chip.transition.duration');
        outline-color: transparent;
    }

    .p-chip-remove-icon:focus-visible {
        box-shadow: dt('chip.remove.icon.focus.ring.shadow');
        outline: dt('chip.remove.icon.focus.ring.width') dt('chip.remove.icon.focus.ring.style') dt('chip.remove.icon.focus.ring.color');
        outline-offset: dt('chip.remove.icon.focus.ring.offset');
    }
`,St={root:"p-chip p-component",image:"p-chip-image",icon:"p-chip-icon",label:"p-chip-label",removeIcon:"p-chip-remove-icon"},wt=ve.extend({name:"chip",style:kt,classes:St}),Ct={name:"BaseChip",extends:Fe,props:{label:{type:[String,Number],default:null},icon:{type:String,default:null},image:{type:String,default:null},removable:{type:Boolean,default:!1},removeIcon:{type:String,default:void 0}},style:wt,provide:function(){return{$pcChip:this,$parentInstance:this}}},ye={name:"Chip",extends:Ct,inheritAttrs:!1,emits:["remove"],data:function(){return{visible:!0}},methods:{onKeydown:function(t){(t.key==="Enter"||t.key==="Backspace")&&this.close(t)},close:function(t){this.visible=!1,this.$emit("remove",t)}},computed:{dataP:function(){return X({removable:this.removable})}},components:{TimesCircleIcon:Le}},Lt=["aria-label","data-p"],Ft=["src"];function xt(e,t,i,n,s,l){return s.visible?(r(),h("div",d({key:0,class:e.cx("root"),"aria-label":e.label},e.ptmi("root"),{"data-p":l.dataP}),[w(e.$slots,"default",{},function(){return[e.image?(r(),h("img",d({key:0,src:e.image},e.ptm("image"),{class:e.cx("image")}),null,16,Ft)):e.$slots.icon?(r(),L(H(e.$slots.icon),d({key:1,class:e.cx("icon")},e.ptm("icon")),null,16,["class"])):e.icon?(r(),h("span",d({key:2,class:[e.cx("icon"),e.icon]},e.ptm("icon")),null,16)):g("",!0),e.label!==null?(r(),h("div",d({key:3,class:e.cx("label")},e.ptm("label")),y(e.label),17)):g("",!0)]}),e.removable?w(e.$slots,"removeicon",{key:0,removeCallback:l.close,keydownCallback:l.onKeydown},function(){return[(r(),L(H(e.removeIcon?"span":"TimesCircleIcon"),d({class:[e.cx("removeIcon"),e.removeIcon],onClick:l.close,onKeydown:l.onKeydown},e.ptm("removeIcon")),null,16,["class","onClick","onKeydown"]))]}):g("",!0)],16,Lt)):g("",!0)}ye.render=xt;var Vt=`
    .p-multiselect {
        display: inline-flex;
        cursor: pointer;
        position: relative;
        user-select: none;
        background: dt('multiselect.background');
        border: 1px solid dt('multiselect.border.color');
        transition:
            background dt('multiselect.transition.duration'),
            color dt('multiselect.transition.duration'),
            border-color dt('multiselect.transition.duration'),
            outline-color dt('multiselect.transition.duration'),
            box-shadow dt('multiselect.transition.duration');
        border-radius: dt('multiselect.border.radius');
        outline-color: transparent;
        box-shadow: dt('multiselect.shadow');
    }

    .p-multiselect:not(.p-disabled):hover {
        border-color: dt('multiselect.hover.border.color');
    }

    .p-multiselect:not(.p-disabled).p-focus {
        border-color: dt('multiselect.focus.border.color');
        box-shadow: dt('multiselect.focus.ring.shadow');
        outline: dt('multiselect.focus.ring.width') dt('multiselect.focus.ring.style') dt('multiselect.focus.ring.color');
        outline-offset: dt('multiselect.focus.ring.offset');
    }

    .p-multiselect.p-variant-filled {
        background: dt('multiselect.filled.background');
    }

    .p-multiselect.p-variant-filled:not(.p-disabled):hover {
        background: dt('multiselect.filled.hover.background');
    }

    .p-multiselect.p-variant-filled.p-focus {
        background: dt('multiselect.filled.focus.background');
    }

    .p-multiselect.p-invalid {
        border-color: dt('multiselect.invalid.border.color');
    }

    .p-multiselect.p-disabled {
        opacity: 1;
        background: dt('multiselect.disabled.background');
    }

    .p-multiselect-dropdown {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: transparent;
        color: dt('multiselect.dropdown.color');
        width: dt('multiselect.dropdown.width');
        border-start-end-radius: dt('multiselect.border.radius');
        border-end-end-radius: dt('multiselect.border.radius');
    }

    .p-multiselect-clear-icon {
        align-self: center;
        color: dt('multiselect.clear.icon.color');
        inset-inline-end: dt('multiselect.dropdown.width');
    }

    .p-multiselect-label-container {
        overflow: hidden;
        flex: 1 1 auto;
        cursor: pointer;
    }

    .p-multiselect-label {
        white-space: nowrap;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: dt('multiselect.padding.y') dt('multiselect.padding.x');
        color: dt('multiselect.color');
    }

    .p-multiselect-display-chip .p-multiselect-label {
        display: flex;
        align-items: center;
        gap: calc(dt('multiselect.padding.y') / 2);
    }

    .p-multiselect-label.p-placeholder {
        color: dt('multiselect.placeholder.color');
    }

    .p-multiselect.p-invalid .p-multiselect-label.p-placeholder {
        color: dt('multiselect.invalid.placeholder.color');
    }

    .p-multiselect.p-disabled .p-multiselect-label {
        color: dt('multiselect.disabled.color');
    }

    .p-multiselect-label-empty {
        overflow: hidden;
        visibility: hidden;
    }

    .p-multiselect-overlay {
        position: absolute;
        top: 0;
        left: 0;
        background: dt('multiselect.overlay.background');
        color: dt('multiselect.overlay.color');
        border: 1px solid dt('multiselect.overlay.border.color');
        border-radius: dt('multiselect.overlay.border.radius');
        box-shadow: dt('multiselect.overlay.shadow');
        min-width: 100%;
    }

    .p-multiselect-header {
        display: flex;
        align-items: center;
        padding: dt('multiselect.list.header.padding');
    }

    .p-multiselect-header .p-checkbox {
        margin-inline-end: dt('multiselect.option.gap');
    }

    .p-multiselect-filter-container {
        flex: 1 1 auto;
    }

    .p-multiselect-filter {
        width: 100%;
    }

    .p-multiselect-list-container {
        overflow: auto;
    }

    .p-multiselect-list {
        margin: 0;
        padding: 0;
        list-style-type: none;
        padding: dt('multiselect.list.padding');
        display: flex;
        flex-direction: column;
        gap: dt('multiselect.list.gap');
    }

    .p-multiselect-option {
        cursor: pointer;
        font-weight: normal;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        gap: dt('multiselect.option.gap');
        padding: dt('multiselect.option.padding');
        border: 0 none;
        color: dt('multiselect.option.color');
        background: transparent;
        transition:
            background dt('multiselect.transition.duration'),
            color dt('multiselect.transition.duration'),
            border-color dt('multiselect.transition.duration'),
            box-shadow dt('multiselect.transition.duration'),
            outline-color dt('multiselect.transition.duration');
        border-radius: dt('multiselect.option.border.radius');
    }

    .p-multiselect-option:not(.p-multiselect-option-selected):not(.p-disabled).p-focus {
        background: dt('multiselect.option.focus.background');
        color: dt('multiselect.option.focus.color');
    }

    .p-multiselect-option:not(.p-multiselect-option-selected):not(.p-disabled):hover {
        background: dt('multiselect.option.focus.background');
        color: dt('multiselect.option.focus.color');
    }

    .p-multiselect-option.p-multiselect-option-selected {
        background: dt('multiselect.option.selected.background');
        color: dt('multiselect.option.selected.color');
    }

    .p-multiselect-option.p-multiselect-option-selected.p-focus {
        background: dt('multiselect.option.selected.focus.background');
        color: dt('multiselect.option.selected.focus.color');
    }

    .p-multiselect-option-group {
        cursor: auto;
        margin: 0;
        padding: dt('multiselect.option.group.padding');
        background: dt('multiselect.option.group.background');
        color: dt('multiselect.option.group.color');
        font-weight: dt('multiselect.option.group.font.weight');
    }

    .p-multiselect-empty-message {
        padding: dt('multiselect.empty.message.padding');
    }

    .p-multiselect-label .p-chip {
        padding-block-start: calc(dt('multiselect.padding.y') / 2);
        padding-block-end: calc(dt('multiselect.padding.y') / 2);
        border-radius: dt('multiselect.chip.border.radius');
    }

    .p-multiselect-label:has(.p-chip) {
        padding: calc(dt('multiselect.padding.y') / 2) calc(dt('multiselect.padding.x') / 2);
    }

    .p-multiselect-fluid {
        display: flex;
        width: 100%;
    }

    .p-multiselect-sm .p-multiselect-label {
        font-size: dt('multiselect.sm.font.size');
        padding-block: dt('multiselect.sm.padding.y');
        padding-inline: dt('multiselect.sm.padding.x');
    }

    .p-multiselect-sm .p-multiselect-dropdown .p-icon {
        font-size: dt('multiselect.sm.font.size');
        width: dt('multiselect.sm.font.size');
        height: dt('multiselect.sm.font.size');
    }

    .p-multiselect-lg .p-multiselect-label {
        font-size: dt('multiselect.lg.font.size');
        padding-block: dt('multiselect.lg.padding.y');
        padding-inline: dt('multiselect.lg.padding.x');
    }

    .p-multiselect-lg .p-multiselect-dropdown .p-icon {
        font-size: dt('multiselect.lg.font.size');
        width: dt('multiselect.lg.font.size');
        height: dt('multiselect.lg.font.size');
    }

    .p-floatlabel-in .p-multiselect-filter {
        padding-block-start: dt('multiselect.padding.y');
        padding-block-end: dt('multiselect.padding.y');
    }
`,Kt={root:function(t){var i=t.props;return{position:i.appendTo==="self"?"relative":void 0}}},Mt={root:function(t){var i=t.instance,n=t.props;return["p-multiselect p-component p-inputwrapper",{"p-multiselect-display-chip":n.display==="chip","p-disabled":n.disabled,"p-invalid":i.$invalid,"p-variant-filled":i.$variant==="filled","p-focus":i.focused,"p-inputwrapper-filled":i.$filled,"p-inputwrapper-focus":i.focused||i.overlayVisible,"p-multiselect-open":i.overlayVisible,"p-multiselect-fluid":i.$fluid,"p-multiselect-sm p-inputfield-sm":n.size==="small","p-multiselect-lg p-inputfield-lg":n.size==="large"}]},labelContainer:"p-multiselect-label-container",label:function(t){var i=t.instance,n=t.props;return["p-multiselect-label",{"p-placeholder":i.label===n.placeholder,"p-multiselect-label-empty":!n.placeholder&&!i.$filled}]},clearIcon:"p-multiselect-clear-icon",chipItem:"p-multiselect-chip-item",pcChip:"p-multiselect-chip",chipIcon:"p-multiselect-chip-icon",dropdown:"p-multiselect-dropdown",loadingIcon:"p-multiselect-loading-icon",dropdownIcon:"p-multiselect-dropdown-icon",overlay:"p-multiselect-overlay p-component",header:"p-multiselect-header",pcFilterContainer:"p-multiselect-filter-container",pcFilter:"p-multiselect-filter",listContainer:"p-multiselect-list-container",list:"p-multiselect-list",optionGroup:"p-multiselect-option-group",option:function(t){var i=t.instance,n=t.option,s=t.index,l=t.getItemOptions,p=t.props;return["p-multiselect-option",{"p-multiselect-option-selected":i.isSelected(n)&&p.highlightOnSelect,"p-focus":i.focusedOptionIndex===i.getOptionIndex(s,l),"p-disabled":i.isOptionDisabled(n)}]},emptyMessage:"p-multiselect-empty-message"},Tt=ve.extend({name:"multiselect",style:Vt,classes:Mt,inlineStyles:Kt}),Dt={name:"BaseMultiSelect",extends:bt,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,optionGroupLabel:null,optionGroupChildren:null,scrollHeight:{type:String,default:"14rem"},placeholder:String,inputId:{type:String,default:null},panelClass:{type:String,default:null},panelStyle:{type:null,default:null},overlayClass:{type:String,default:null},overlayStyle:{type:null,default:null},dataKey:null,showClear:{type:Boolean,default:!1},clearIcon:{type:String,default:void 0},resetFilterOnClear:{type:Boolean,default:!1},filter:Boolean,filterPlaceholder:String,filterLocale:String,filterMatchMode:{type:String,default:"contains"},filterFields:{type:Array,default:null},appendTo:{type:[String,Object],default:"body"},display:{type:String,default:"comma"},selectedItemsLabel:{type:String,default:null},maxSelectedLabels:{type:Number,default:null},selectionLimit:{type:Number,default:null},showToggleAll:{type:Boolean,default:!0},loading:{type:Boolean,default:!1},checkboxIcon:{type:String,default:void 0},dropdownIcon:{type:String,default:void 0},filterIcon:{type:String,default:void 0},loadingIcon:{type:String,default:void 0},removeTokenIcon:{type:String,default:void 0},chipIcon:{type:String,default:void 0},selectAll:{type:Boolean,default:null},resetFilterOnHide:{type:Boolean,default:!1},virtualScrollerOptions:{type:Object,default:null},autoOptionFocus:{type:Boolean,default:!1},autoFilterFocus:{type:Boolean,default:!1},focusOnHover:{type:Boolean,default:!0},highlightOnSelect:{type:Boolean,default:!1},filterMessage:{type:String,default:null},selectionMessage:{type:String,default:null},emptySelectionMessage:{type:String,default:null},emptyFilterMessage:{type:String,default:null},emptyMessage:{type:String,default:null},tabindex:{type:Number,default:0},ariaLabel:{type:String,default:null},ariaLabelledby:{type:String,default:null}},style:Tt,provide:function(){return{$pcMultiSelect:this,$parentInstance:this}}};function _(e){"@babel/helpers - typeof";return _=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},_(e)}function he(e,t){var i=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);t&&(n=n.filter(function(s){return Object.getOwnPropertyDescriptor(e,s).enumerable})),i.push.apply(i,n)}return i}function fe(e){for(var t=1;t<arguments.length;t++){var i=arguments[t]!=null?arguments[t]:{};t%2?he(Object(i),!0).forEach(function(n){$(e,n,i[n])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(i)):he(Object(i)).forEach(function(n){Object.defineProperty(e,n,Object.getOwnPropertyDescriptor(i,n))})}return e}function $(e,t,i){return(t=At(t))in e?Object.defineProperty(e,t,{value:i,enumerable:!0,configurable:!0,writable:!0}):e[t]=i,e}function At(e){var t=Et(e,"string");return _(t)=="symbol"?t:t+""}function Et(e,t){if(_(e)!="object"||!e)return e;var i=e[Symbol.toPrimitive];if(i!==void 0){var n=i.call(e,t);if(_(n)!="object")return n;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function me(e){return $t(e)||Rt(e)||zt(e)||Pt()}function Pt(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function zt(e,t){if(e){if(typeof e=="string")return ue(e,t);var i={}.toString.call(e).slice(8,-1);return i==="Object"&&e.constructor&&(i=e.constructor.name),i==="Map"||i==="Set"?Array.from(e):i==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(i)?ue(e,t):void 0}}function Rt(e){if(typeof Symbol<"u"&&e[Symbol.iterator]!=null||e["@@iterator"]!=null)return Array.from(e)}function $t(e){if(Array.isArray(e))return ue(e)}function ue(e,t){(t==null||t>e.length)&&(t=e.length);for(var i=0,n=Array(t);i<t;i++)n[i]=e[i];return n}var Oe={name:"MultiSelect",extends:Dt,inheritAttrs:!1,emits:["change","focus","blur","before-show","before-hide","show","hide","filter","selectall-change"],inject:{$pcFluid:{default:null}},outsideClickListener:null,scrollHandler:null,resizeListener:null,overlay:null,list:null,virtualScroller:null,startRangeIndex:-1,searchTimeout:null,searchValue:"",selectOnFocus:!1,data:function(){return{clicked:!1,focused:!1,focusedOptionIndex:-1,filterValue:null,overlayVisible:!1}},watch:{options:function(){this.autoUpdateModel()}},mounted:function(){this.autoUpdateModel()},beforeUnmount:function(){this.unbindOutsideClickListener(),this.unbindResizeListener(),this.scrollHandler&&(this.scrollHandler.destroy(),this.scrollHandler=null),this.overlay&&(re.clear(this.overlay),this.overlay=null)},methods:{getOptionIndex:function(t,i){return this.virtualScrollerDisabled?t:i&&i(t).index},getOptionLabel:function(t){return this.optionLabel?W(t,this.optionLabel):t},getOptionValue:function(t){return this.optionValue?W(t,this.optionValue):t},getOptionRenderKey:function(t,i){return this.dataKey?W(t,this.dataKey):this.getOptionLabel(t)+"_".concat(i)},getHeaderCheckboxPTOptions:function(t){return this.ptm(t,{context:{selected:this.allSelected}})},getCheckboxPTOptions:function(t,i,n,s){return this.ptm(s,{context:{selected:this.isSelected(t),focused:this.focusedOptionIndex===this.getOptionIndex(n,i),disabled:this.isOptionDisabled(t)}})},isOptionDisabled:function(t){return this.maxSelectionLimitReached&&!this.isSelected(t)?!0:this.optionDisabled?W(t,this.optionDisabled):!1},isOptionGroup:function(t){return!!(this.optionGroupLabel&&t.optionGroup&&t.group)},getOptionGroupLabel:function(t){return W(t,this.optionGroupLabel)},getOptionGroupChildren:function(t){return W(t,this.optionGroupChildren)},getAriaPosInset:function(t){var i=this;return(this.optionGroupLabel?t-this.visibleOptions.slice(0,t).filter(function(n){return i.isOptionGroup(n)}).length:t)+1},show:function(t){this.$emit("before-show"),this.overlayVisible=!0,this.focusedOptionIndex=this.focusedOptionIndex!==-1?this.focusedOptionIndex:this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex(),t&&j(this.$refs.focusInput)},hide:function(t){var i=this,n=function(){i.$emit("before-hide"),i.overlayVisible=!1,i.clicked=!1,i.focusedOptionIndex=-1,i.searchValue="",i.resetFilterOnHide&&(i.filterValue=null),t&&j(i.$refs.focusInput)};setTimeout(function(){n()},0)},onFocus:function(t){this.disabled||(this.focused=!0,this.overlayVisible&&(this.focusedOptionIndex=this.focusedOptionIndex!==-1?this.focusedOptionIndex:this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex(),!this.autoFilterFocus&&this.scrollInView(this.focusedOptionIndex)),this.$emit("focus",t))},onBlur:function(t){var i,n;this.clicked=!1,this.focused=!1,this.focusedOptionIndex=-1,this.searchValue="",this.$emit("blur",t),(i=(n=this.formField).onBlur)===null||i===void 0||i.call(n)},onKeyDown:function(t){var i=this;if(this.disabled){t.preventDefault();return}var n=t.metaKey||t.ctrlKey;switch(t.code){case"ArrowDown":this.onArrowDownKey(t);break;case"ArrowUp":this.onArrowUpKey(t);break;case"Home":this.onHomeKey(t);break;case"End":this.onEndKey(t);break;case"PageDown":this.onPageDownKey(t);break;case"PageUp":this.onPageUpKey(t);break;case"Enter":case"NumpadEnter":case"Space":this.onEnterKey(t);break;case"Escape":this.onEscapeKey(t);break;case"Tab":this.onTabKey(t);break;case"ShiftLeft":case"ShiftRight":this.onShiftKey(t);break;default:if(t.code==="KeyA"&&n){var s=this.visibleOptions.filter(function(l){return i.isValidOption(l)}).map(function(l){return i.getOptionValue(l)});this.updateModel(t,s),t.preventDefault();break}!n&&je(t.key)&&(!this.overlayVisible&&this.show(),this.searchOptions(t),t.preventDefault());break}this.clicked=!1},onContainerClick:function(t){this.disabled||this.loading||t.target.tagName==="INPUT"||t.target.getAttribute("data-pc-section")==="clearicon"||t.target.closest('[data-pc-section="clearicon"]')||((!this.overlay||!this.overlay.contains(t.target))&&(this.overlayVisible?this.hide(!0):this.show(!0)),this.clicked=!0)},onClearClick:function(t){this.updateModel(t,[]),this.resetFilterOnClear&&(this.filterValue=null)},onFirstHiddenFocus:function(t){var i=t.relatedTarget===this.$refs.focusInput?Ue(this.overlay,':not([data-p-hidden-focusable="true"])'):this.$refs.focusInput;j(i)},onLastHiddenFocus:function(t){var i=t.relatedTarget===this.$refs.focusInput?Ge(this.overlay,':not([data-p-hidden-focusable="true"])'):this.$refs.focusInput;j(i)},onOptionSelect:function(t,i){var n=this,s=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1,l=arguments.length>3&&arguments[3]!==void 0?arguments[3]:!1;if(!(this.disabled||this.isOptionDisabled(i))){var p=this.isSelected(i),f=null;p?f=this.d_value.filter(function(b){return!ie(b,n.getOptionValue(i),n.equalityKey)}):f=[].concat(me(this.d_value||[]),[this.getOptionValue(i)]),this.updateModel(t,f),s!==-1&&(this.focusedOptionIndex=s),l&&j(this.$refs.focusInput)}},onOptionMouseMove:function(t,i){this.focusOnHover&&this.changeFocusedOptionIndex(t,i)},onOptionSelectRange:function(t){var i=this,n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:-1,s=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1;if(n===-1&&(n=this.findNearestSelectedOptionIndex(s,!0)),s===-1&&(s=this.findNearestSelectedOptionIndex(n)),n!==-1&&s!==-1){var l=Math.min(n,s),p=Math.max(n,s),f=this.visibleOptions.slice(l,p+1).filter(function(b){return i.isValidOption(b)}).map(function(b){return i.getOptionValue(b)});this.updateModel(t,f)}},onFilterChange:function(t){var i=t.target.value;this.filterValue=i,this.focusedOptionIndex=-1,this.$emit("filter",{originalEvent:t,value:i}),!this.virtualScrollerDisabled&&this.virtualScroller.scrollToIndex(0)},onFilterKeyDown:function(t){switch(t.code){case"ArrowDown":this.onArrowDownKey(t);break;case"ArrowUp":this.onArrowUpKey(t,!0);break;case"ArrowLeft":case"ArrowRight":this.onArrowLeftKey(t,!0);break;case"Home":this.onHomeKey(t,!0);break;case"End":this.onEndKey(t,!0);break;case"Enter":case"NumpadEnter":this.onEnterKey(t);break;case"Escape":this.onEscapeKey(t);break;case"Tab":this.onTabKey(t,!0);break}},onFilterBlur:function(){this.focusedOptionIndex=-1},onFilterUpdated:function(){this.overlayVisible&&this.alignOverlay()},onOverlayClick:function(t){ft.emit("overlay-click",{originalEvent:t,target:this.$el})},onOverlayKeyDown:function(t){switch(t.code){case"Escape":this.onEscapeKey(t);break}},onArrowDownKey:function(t){if(!this.overlayVisible)this.show();else{var i=this.focusedOptionIndex!==-1?this.findNextOptionIndex(this.focusedOptionIndex):this.clicked?this.findFirstOptionIndex():this.findFirstFocusedOptionIndex();t.shiftKey&&this.onOptionSelectRange(t,this.startRangeIndex,i),this.changeFocusedOptionIndex(t,i)}t.preventDefault()},onArrowUpKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;if(t.altKey&&!i)this.focusedOptionIndex!==-1&&this.onOptionSelect(t,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(),t.preventDefault();else{var n=this.focusedOptionIndex!==-1?this.findPrevOptionIndex(this.focusedOptionIndex):this.clicked?this.findLastOptionIndex():this.findLastFocusedOptionIndex();t.shiftKey&&this.onOptionSelectRange(t,n,this.startRangeIndex),this.changeFocusedOptionIndex(t,n),!this.overlayVisible&&this.show(),t.preventDefault()}},onArrowLeftKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;i&&(this.focusedOptionIndex=-1)},onHomeKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;if(i){var n=t.currentTarget;t.shiftKey?n.setSelectionRange(0,t.target.selectionStart):(n.setSelectionRange(0,0),this.focusedOptionIndex=-1)}else{var s=t.metaKey||t.ctrlKey,l=this.findFirstOptionIndex();t.shiftKey&&s&&this.onOptionSelectRange(t,l,this.startRangeIndex),this.changeFocusedOptionIndex(t,l),!this.overlayVisible&&this.show()}t.preventDefault()},onEndKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;if(i){var n=t.currentTarget;if(t.shiftKey)n.setSelectionRange(t.target.selectionStart,n.value.length);else{var s=n.value.length;n.setSelectionRange(s,s),this.focusedOptionIndex=-1}}else{var l=t.metaKey||t.ctrlKey,p=this.findLastOptionIndex();t.shiftKey&&l&&this.onOptionSelectRange(t,this.startRangeIndex,p),this.changeFocusedOptionIndex(t,p),!this.overlayVisible&&this.show()}t.preventDefault()},onPageUpKey:function(t){this.scrollInView(0),t.preventDefault()},onPageDownKey:function(t){this.scrollInView(this.visibleOptions.length-1),t.preventDefault()},onEnterKey:function(t){this.overlayVisible?this.focusedOptionIndex!==-1&&(t.shiftKey?this.onOptionSelectRange(t,this.focusedOptionIndex):this.onOptionSelect(t,this.visibleOptions[this.focusedOptionIndex])):(this.focusedOptionIndex=-1,this.onArrowDownKey(t)),t.preventDefault()},onEscapeKey:function(t){this.overlayVisible&&(this.hide(!0),t.stopPropagation()),t.preventDefault()},onTabKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;i||(this.overlayVisible&&this.hasFocusableElements()?(j(t.shiftKey?this.$refs.lastHiddenFocusableElementOnOverlay:this.$refs.firstHiddenFocusableElementOnOverlay),t.preventDefault()):(this.focusedOptionIndex!==-1&&this.onOptionSelect(t,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(this.filter)))},onShiftKey:function(){this.startRangeIndex=this.focusedOptionIndex},onOverlayEnter:function(t){re.set("overlay",t,this.$primevue.config.zIndex.overlay),Be(t,{position:"absolute",top:"0"}),this.alignOverlay(),this.scrollInView(),this.autoFilterFocus&&j(this.$refs.filterInput.$el),this.autoUpdateModel(),this.$attrSelector&&t.setAttribute(this.$attrSelector,"")},onOverlayAfterEnter:function(){this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.$emit("show")},onOverlayLeave:function(t){t.style.pointerEvents="none",this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.$emit("hide"),this.overlay=null},onOverlayAfterLeave:function(t){re.clear(t)},alignOverlay:function(){this.appendTo==="self"?Re(this.overlay,this.$el):(this.overlay.style.minWidth=$e(this.$el)+"px",He(this.overlay,this.$el))},bindOutsideClickListener:function(){var t=this;this.outsideClickListener||(this.outsideClickListener=function(i){t.overlayVisible&&t.isOutsideClicked(i)&&t.hide()},document.addEventListener("click",this.outsideClickListener,!0))},unbindOutsideClickListener:function(){this.outsideClickListener&&(document.removeEventListener("click",this.outsideClickListener,!0),this.outsideClickListener=null)},bindScrollListener:function(){var t=this;this.scrollHandler||(this.scrollHandler=new ht(this.$refs.container,function(){t.overlayVisible&&t.hide()})),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var t=this;this.resizeListener||(this.resizeListener=function(){t.overlayVisible&&!ze()&&t.hide()},window.addEventListener("resize",this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&(window.removeEventListener("resize",this.resizeListener),this.resizeListener=null)},isOutsideClicked:function(t){return!(this.$el.isSameNode(t.target)||this.$el.contains(t.target)||this.overlay&&this.overlay.contains(t.target))},getLabelByValue:function(t){var i=this,n=this.optionGroupLabel?this.flatOptions(this.options):this.options||[],s=n.find(function(l){return!i.isOptionGroup(l)&&ie(i.getOptionValue(l),t,i.equalityKey)});return this.getOptionLabel(s)},getSelectedItemsLabel:function(){var t=/{(.*?)}/,i=this.selectedItemsLabel||this.$primevue.config.locale.selectionMessage;return t.test(i)?i.replace(i.match(t)[0],this.d_value.length+""):i},onToggleAll:function(t){var i=this;if(this.selectAll!==null)this.$emit("selectall-change",{originalEvent:t,checked:!this.allSelected});else{var n=this.allSelected?[]:this.visibleOptions.filter(function(s){return i.isValidOption(s)}).map(function(s){return i.getOptionValue(s)});this.updateModel(t,n)}},removeOption:function(t,i){var n=this;t.stopPropagation();var s=this.d_value.filter(function(l){return!ie(l,i,n.equalityKey)});this.updateModel(t,s)},clearFilter:function(){this.filterValue=null},hasFocusableElements:function(){return Pe(this.overlay,':not([data-p-hidden-focusable="true"])').length>0},isOptionMatched:function(t){var i;return this.isValidOption(t)&&typeof this.getOptionLabel(t)=="string"&&((i=this.getOptionLabel(t))===null||i===void 0?void 0:i.toLocaleLowerCase(this.filterLocale).startsWith(this.searchValue.toLocaleLowerCase(this.filterLocale)))},isValidOption:function(t){return U(t)&&!(this.isOptionDisabled(t)||this.isOptionGroup(t))},isValidSelectedOption:function(t){return this.isValidOption(t)&&this.isSelected(t)},isEquals:function(t,i){return ie(t,i,this.equalityKey)},isSelected:function(t){var i=this,n=this.getOptionValue(t);return(this.d_value||[]).some(function(s){return i.isEquals(s,n)})},findFirstOptionIndex:function(){var t=this;return this.visibleOptions.findIndex(function(i){return t.isValidOption(i)})},findLastOptionIndex:function(){var t=this;return te(this.visibleOptions,function(i){return t.isValidOption(i)})},findNextOptionIndex:function(t){var i=this,n=t<this.visibleOptions.length-1?this.visibleOptions.slice(t+1).findIndex(function(s){return i.isValidOption(s)}):-1;return n>-1?n+t+1:t},findPrevOptionIndex:function(t){var i=this,n=t>0?te(this.visibleOptions.slice(0,t),function(s){return i.isValidOption(s)}):-1;return n>-1?n:t},findSelectedOptionIndex:function(){var t=this;if(this.$filled){for(var i=function(){var p=t.d_value[s],f=t.visibleOptions.findIndex(function(b){return t.isValidSelectedOption(b)&&t.isEquals(p,t.getOptionValue(b))});if(f>-1)return{v:f}},n,s=this.d_value.length-1;s>=0;s--)if(n=i(),n)return n.v}return-1},findFirstSelectedOptionIndex:function(){var t=this;return this.$filled?this.visibleOptions.findIndex(function(i){return t.isValidSelectedOption(i)}):-1},findLastSelectedOptionIndex:function(){var t=this;return this.$filled?te(this.visibleOptions,function(i){return t.isValidSelectedOption(i)}):-1},findNextSelectedOptionIndex:function(t){var i=this,n=this.$filled&&t<this.visibleOptions.length-1?this.visibleOptions.slice(t+1).findIndex(function(s){return i.isValidSelectedOption(s)}):-1;return n>-1?n+t+1:-1},findPrevSelectedOptionIndex:function(t){var i=this,n=this.$filled&&t>0?te(this.visibleOptions.slice(0,t),function(s){return i.isValidSelectedOption(s)}):-1;return n>-1?n:-1},findNearestSelectedOptionIndex:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,n=-1;return this.$filled&&(i?(n=this.findPrevSelectedOptionIndex(t),n=n===-1?this.findNextSelectedOptionIndex(t):n):(n=this.findNextSelectedOptionIndex(t),n=n===-1?this.findPrevSelectedOptionIndex(t):n)),n>-1?n:t},findFirstFocusedOptionIndex:function(){var t=this.findFirstSelectedOptionIndex();return t<0?this.findFirstOptionIndex():t},findLastFocusedOptionIndex:function(){var t=this.findSelectedOptionIndex();return t<0?this.findLastOptionIndex():t},searchOptions:function(t){var i=this;this.searchValue=(this.searchValue||"")+t.key;var n=-1;U(this.searchValue)&&(this.focusedOptionIndex!==-1?(n=this.visibleOptions.slice(this.focusedOptionIndex).findIndex(function(s){return i.isOptionMatched(s)}),n=n===-1?this.visibleOptions.slice(0,this.focusedOptionIndex).findIndex(function(s){return i.isOptionMatched(s)}):n+this.focusedOptionIndex):n=this.visibleOptions.findIndex(function(s){return i.isOptionMatched(s)}),n===-1&&this.focusedOptionIndex===-1&&(n=this.findFirstFocusedOptionIndex()),n!==-1&&this.changeFocusedOptionIndex(t,n)),this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(function(){i.searchValue="",i.searchTimeout=null},500)},changeFocusedOptionIndex:function(t,i){this.focusedOptionIndex!==i&&(this.focusedOptionIndex=i,this.scrollInView(),this.selectOnFocus&&this.onOptionSelect(t,this.visibleOptions[i]))},scrollInView:function(){var t=this,i=arguments.length>0&&arguments[0]!==void 0?arguments[0]:-1;this.$nextTick(function(){var n=i!==-1?"".concat(t.$id,"_").concat(i):t.focusedOptionId,s=Ee(t.list,'li[id="'.concat(n,'"]'));s?s.scrollIntoView&&s.scrollIntoView({block:"nearest",inline:"nearest"}):t.virtualScrollerDisabled||t.virtualScroller&&t.virtualScroller.scrollToIndex(i!==-1?i:t.focusedOptionIndex)})},autoUpdateModel:function(){if(this.autoOptionFocus&&(this.focusedOptionIndex=this.findFirstFocusedOptionIndex()),this.selectOnFocus&&this.autoOptionFocus&&!this.$filled){var t=this.getOptionValue(this.visibleOptions[this.focusedOptionIndex]);this.updateModel(null,[t])}},updateModel:function(t,i){this.writeValue(i,t),this.$emit("change",{originalEvent:t,value:i})},flatOptions:function(t){var i=this;return(t||[]).reduce(function(n,s,l){var p=i.getOptionGroupChildren(s);return p&&Array.isArray(p)?(n.push({optionGroup:s,group:!0,index:l}),p.forEach(function(f){return n.push(f)})):n.push(s),n},[])},overlayRef:function(t){this.overlay=t},listRef:function(t,i){this.list=t,i&&i(t)},virtualScrollerRef:function(t){this.virtualScroller=t}},computed:{visibleOptions:function(){var t=this,i=this.optionGroupLabel?this.flatOptions(this.options):this.options||[];if(this.filterValue){var n=Ae.filter(i,this.searchFields,this.filterValue,this.filterMatchMode,this.filterLocale);if(this.optionGroupLabel){var s=this.options||[],l=[];return s.forEach(function(p){var f=t.getOptionGroupChildren(p),b=f.filter(function(B){return n.includes(B)});b.length>0&&l.push(fe(fe({},p),{},$({},typeof t.optionGroupChildren=="string"?t.optionGroupChildren:"items",me(b))))}),this.flatOptions(l)}return n}return i},label:function(){var t;if(this.d_value&&this.d_value.length)if(this.loading&&(!this.options||this.options.length===0))t=this.placeholder;else{if(U(this.maxSelectedLabels)&&this.d_value.length>this.maxSelectedLabels)return this.getSelectedItemsLabel();t="";for(var i=0;i<this.d_value.length;i++)i!==0&&(t+=", "),t+=this.getLabelByValue(this.d_value[i])}else t=this.placeholder;return t},chipSelectedItems:function(){return U(this.maxSelectedLabels)&&this.d_value&&this.d_value.length>this.maxSelectedLabels},allSelected:function(){var t=this;return this.selectAll!==null?this.selectAll:U(this.visibleOptions)&&this.visibleOptions.every(function(i){return t.isOptionGroup(i)||t.isOptionDisabled(i)||t.isSelected(i)})},hasSelectedOption:function(){return this.$filled},equalityKey:function(){return this.optionValue?null:this.dataKey},searchFields:function(){return this.filterFields||[this.optionLabel]},maxSelectionLimitReached:function(){return this.selectionLimit&&this.d_value&&this.d_value.length===this.selectionLimit},filterResultMessageText:function(){return U(this.visibleOptions)?this.filterMessageText.replaceAll("{0}",this.visibleOptions.length):this.emptyFilterMessageText},filterMessageText:function(){return this.filterMessage||this.$primevue.config.locale.searchMessage||""},emptyFilterMessageText:function(){return this.emptyFilterMessage||this.$primevue.config.locale.emptySearchMessage||this.$primevue.config.locale.emptyFilterMessage||""},emptyMessageText:function(){return this.emptyMessage||this.$primevue.config.locale.emptyMessage||""},selectionMessageText:function(){return this.selectionMessage||this.$primevue.config.locale.selectionMessage||""},emptySelectionMessageText:function(){return this.emptySelectionMessage||this.$primevue.config.locale.emptySelectionMessage||""},selectedMessageText:function(){return this.$filled?this.selectionMessageText.replaceAll("{0}",this.d_value.length):this.emptySelectionMessageText},focusedOptionId:function(){return this.focusedOptionIndex!==-1?"".concat(this.$id,"_").concat(this.focusedOptionIndex):null},ariaSetSize:function(){var t=this;return this.visibleOptions.filter(function(i){return!t.isOptionGroup(i)}).length},toggleAllAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria[this.allSelected?"selectAll":"unselectAll"]:void 0},listAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria.listLabel:void 0},virtualScrollerDisabled:function(){return!this.virtualScrollerOptions},hasFluid:function(){return De(this.fluid)?!!this.$pcFluid:this.fluid},isClearIconVisible:function(){return this.showClear&&this.d_value&&this.d_value.length&&this.d_value!=null&&U(this.options)&&!this.disabled&&!this.loading},containerDataP:function(){return X($({invalid:this.$invalid,disabled:this.disabled,focus:this.focused,fluid:this.$fluid,filled:this.$variant==="filled"},this.size,this.size))},labelDataP:function(){return X($($($({placeholder:this.label===this.placeholder,clearable:this.showClear,disabled:this.disabled},this.size,this.size),"has-chip",this.display==="chip"&&this.d_value&&this.d_value.length&&(this.maxSelectedLabels?this.d_value.length<=this.maxSelectedLabels:!0)),"empty",!this.placeholder&&!this.$filled))},dropdownIconDataP:function(){return X($({},this.size,this.size))},overlayDataP:function(){return X($({},"portal-"+this.appendTo,"portal-"+this.appendTo))}},directives:{ripple:Te},components:{InputText:ge,Checkbox:mt,VirtualScroller:pt,Portal:Me,Chip:ye,IconField:ct,InputIcon:ut,TimesIcon:Ke,SearchIcon:dt,ChevronDownIcon:rt,SpinnerIcon:Ve,CheckIcon:xe}};function ee(e){"@babel/helpers - typeof";return ee=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},ee(e)}function be(e,t,i){return(t=Ht(t))in e?Object.defineProperty(e,t,{value:i,enumerable:!0,configurable:!0,writable:!0}):e[t]=i,e}function Ht(e){var t=Bt(e,"string");return ee(t)=="symbol"?t:t+""}function Bt(e,t){if(ee(e)!="object"||!e)return e;var i=e[Symbol.toPrimitive];if(i!==void 0){var n=i.call(e,t);if(ee(n)!="object")return n;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}var Gt=["data-p"],Ut=["id","disabled","placeholder","tabindex","aria-label","aria-labelledby","aria-expanded","aria-controls","aria-activedescendant","aria-invalid"],jt=["data-p"],Nt={key:1},qt=["data-p"],Jt=["id","aria-label"],Wt=["id"],Yt=["id","aria-label","aria-selected","aria-disabled","aria-setsize","aria-posinset","onClick","onMousemove","data-p-selected","data-p-focused","data-p-disabled"];function Qt(e,t,i,n,s,l){var p=A("Chip"),f=A("SpinnerIcon"),b=A("Checkbox"),B=A("InputText"),Y=A("SearchIcon"),q=A("InputIcon"),V=A("IconField"),K=A("VirtualScroller"),C=A("Portal"),Q=Ne("ripple");return r(),h("div",d({ref:"container",class:e.cx("root"),style:e.sx("root"),onClick:t[7]||(t[7]=function(){return l.onContainerClick&&l.onContainerClick.apply(l,arguments)}),"data-p":l.containerDataP},e.ptmi("root")),[c("div",d({class:"p-hidden-accessible"},e.ptm("hiddenInputContainer"),{"data-p-hidden-accessible":!0}),[c("input",d({ref:"focusInput",id:e.inputId,type:"text",readonly:"",disabled:e.disabled,placeholder:e.placeholder,tabindex:e.disabled?-1:e.tabindex,role:"combobox","aria-label":e.ariaLabel,"aria-labelledby":e.ariaLabelledby,"aria-haspopup":"listbox","aria-expanded":s.overlayVisible,"aria-controls":s.overlayVisible?e.$id+"_list":void 0,"aria-activedescendant":s.focused?l.focusedOptionId:void 0,"aria-invalid":e.invalid||void 0,onFocus:t[0]||(t[0]=function(){return l.onFocus&&l.onFocus.apply(l,arguments)}),onBlur:t[1]||(t[1]=function(){return l.onBlur&&l.onBlur.apply(l,arguments)}),onKeydown:t[2]||(t[2]=function(){return l.onKeyDown&&l.onKeyDown.apply(l,arguments)})},e.ptm("hiddenInput")),null,16,Ut)],16),c("div",d({class:e.cx("labelContainer")},e.ptm("labelContainer")),[c("div",d({class:e.cx("label"),"data-p":l.labelDataP},e.ptm("label")),[w(e.$slots,"value",{value:e.d_value,placeholder:e.placeholder},function(){return[e.display==="comma"?(r(),h(N,{key:0},[P(y(l.label||"empty"),1)],64)):e.display==="chip"?(r(),h(N,{key:1},[e.loading&&(!e.options||e.options.length===0)?(r(),h(N,{key:0},[P(y(e.placeholder||"empty"),1)],64)):l.chipSelectedItems?(r(),h("span",Nt,y(l.label),1)):(r(!0),h(N,{key:2},pe(e.d_value,function(m,z){return r(),h("span",d({key:"chip-".concat(l.getLabelByValue(m),"_").concat(z),class:e.cx("chipItem")},{ref_for:!0},e.ptm("chipItem")),[w(e.$slots,"chip",{value:m,removeCallback:function(x){return l.removeOption(x,m)}},function(){return[k(p,{class:E(e.cx("pcChip")),label:l.getLabelByValue(m),removeIcon:e.chipIcon||e.removeTokenIcon,removable:"",unstyled:e.unstyled,onRemove:function(x){return l.removeOption(x,m)},pt:e.ptm("pcChip")},{removeicon:T(function(){return[w(e.$slots,e.$slots.chipicon?"chipicon":"removetokenicon",{class:E(e.cx("chipIcon")),item:m,removeCallback:function(x){return l.removeOption(x,m)}})]}),_:2},1032,["class","label","removeIcon","unstyled","onRemove","pt"])]})],16)}),128)),!e.d_value||e.d_value.length===0?(r(),h(N,{key:3},[P(y(e.placeholder||"empty"),1)],64)):g("",!0)],64)):g("",!0)]})],16,jt)],16),l.isClearIconVisible?w(e.$slots,"clearicon",{key:0,class:E(e.cx("clearIcon")),clearCallback:l.onClearClick},function(){return[(r(),L(H(e.clearIcon?"i":"TimesIcon"),d({ref:"clearIcon",class:[e.cx("clearIcon"),e.clearIcon],onClick:l.onClearClick},e.ptm("clearIcon"),{"data-pc-section":"clearicon"}),null,16,["class","onClick"]))]}):g("",!0),c("div",d({class:e.cx("dropdown")},e.ptm("dropdown")),[e.loading?w(e.$slots,"loadingicon",{key:0,class:E(e.cx("loadingIcon"))},function(){return[e.loadingIcon?(r(),h("span",d({key:0,class:[e.cx("loadingIcon"),"pi-spin",e.loadingIcon],"aria-hidden":"true"},e.ptm("loadingIcon")),null,16)):(r(),L(f,d({key:1,class:e.cx("loadingIcon"),spin:"","aria-hidden":"true"},e.ptm("loadingIcon")),null,16,["class"]))]}):w(e.$slots,"dropdownicon",{key:1,class:E(e.cx("dropdownIcon"))},function(){return[(r(),L(H(e.dropdownIcon?"span":"ChevronDownIcon"),d({class:[e.cx("dropdownIcon"),e.dropdownIcon],"aria-hidden":"true","data-p":l.dropdownIconDataP},e.ptm("dropdownIcon")),null,16,["class","data-p"]))]})],16),k(C,{appendTo:e.appendTo},{default:T(function(){return[k(qe,d({name:"p-anchored-overlay",onEnter:l.onOverlayEnter,onAfterEnter:l.onOverlayAfterEnter,onLeave:l.onOverlayLeave,onAfterLeave:l.onOverlayAfterLeave},e.ptm("transition")),{default:T(function(){return[s.overlayVisible?(r(),h("div",d({key:0,ref:l.overlayRef,style:[e.panelStyle,e.overlayStyle],class:[e.cx("overlay"),e.panelClass,e.overlayClass],onClick:t[5]||(t[5]=function(){return l.onOverlayClick&&l.onOverlayClick.apply(l,arguments)}),onKeydown:t[6]||(t[6]=function(){return l.onOverlayKeyDown&&l.onOverlayKeyDown.apply(l,arguments)}),"data-p":l.overlayDataP},e.ptm("overlay")),[c("span",d({ref:"firstHiddenFocusableElementOnOverlay",role:"presentation","aria-hidden":"true",class:"p-hidden-accessible p-hidden-focusable",tabindex:0,onFocus:t[3]||(t[3]=function(){return l.onFirstHiddenFocus&&l.onFirstHiddenFocus.apply(l,arguments)})},e.ptm("hiddenFirstFocusableEl"),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16),w(e.$slots,"header",{value:e.d_value,options:l.visibleOptions}),e.showToggleAll&&e.selectionLimit==null||e.filter?(r(),h("div",d({key:0,class:e.cx("header")},e.ptm("header")),[e.showToggleAll&&e.selectionLimit==null?(r(),L(b,{key:0,modelValue:l.allSelected,binary:!0,disabled:e.disabled,variant:e.variant,"aria-label":l.toggleAllAriaLabel,onChange:l.onToggleAll,unstyled:e.unstyled,pt:l.getHeaderCheckboxPTOptions("pcHeaderCheckbox"),formControl:{novalidate:!0}},{icon:T(function(m){return[e.$slots.headercheckboxicon?(r(),L(H(e.$slots.headercheckboxicon),{key:0,checked:m.checked,class:E(m.class)},null,8,["checked","class"])):m.checked?(r(),L(H(e.checkboxIcon?"span":"CheckIcon"),d({key:1,class:[m.class,be({},e.checkboxIcon,m.checked)]},l.getHeaderCheckboxPTOptions("pcHeaderCheckbox.icon")),null,16,["class"])):g("",!0)]}),_:1},8,["modelValue","disabled","variant","aria-label","onChange","unstyled","pt"])):g("",!0),e.filter?(r(),L(V,{key:1,class:E(e.cx("pcFilterContainer")),unstyled:e.unstyled,pt:e.ptm("pcFilterContainer")},{default:T(function(){return[k(B,{ref:"filterInput",value:s.filterValue,onVnodeMounted:l.onFilterUpdated,onVnodeUpdated:l.onFilterUpdated,class:E(e.cx("pcFilter")),placeholder:e.filterPlaceholder,disabled:e.disabled,variant:e.variant,unstyled:e.unstyled,role:"searchbox",autocomplete:"off","aria-owns":e.$id+"_list","aria-activedescendant":l.focusedOptionId,onKeydown:l.onFilterKeyDown,onBlur:l.onFilterBlur,onInput:l.onFilterChange,pt:e.ptm("pcFilter"),formControl:{novalidate:!0}},null,8,["value","onVnodeMounted","onVnodeUpdated","class","placeholder","disabled","variant","unstyled","aria-owns","aria-activedescendant","onKeydown","onBlur","onInput","pt"]),k(q,{unstyled:e.unstyled,pt:e.ptm("pcFilterIconContainer")},{default:T(function(){return[w(e.$slots,"filtericon",{},function(){return[e.filterIcon?(r(),h("span",d({key:0,class:e.filterIcon},e.ptm("filterIcon")),null,16)):(r(),L(Y,Je(d({key:1},e.ptm("filterIcon"))),null,16))]})]}),_:3},8,["unstyled","pt"])]}),_:3},8,["class","unstyled","pt"])):g("",!0),e.filter?(r(),h("span",d({key:2,role:"status","aria-live":"polite",class:"p-hidden-accessible"},e.ptm("hiddenFilterResult"),{"data-p-hidden-accessible":!0}),y(l.filterResultMessageText),17)):g("",!0)],16)):g("",!0),c("div",d({class:e.cx("listContainer"),style:{"max-height":l.virtualScrollerDisabled?e.scrollHeight:""}},e.ptm("listContainer")),[k(K,d({ref:l.virtualScrollerRef},e.virtualScrollerOptions,{items:l.visibleOptions,style:{height:e.scrollHeight},tabindex:-1,disabled:l.virtualScrollerDisabled,pt:e.ptm("virtualScroller")}),We({content:T(function(m){var z=m.styleClass,J=m.contentRef,x=m.items,O=m.getItemOptions,G=m.contentStyle,R=m.itemSize;return[c("ul",d({ref:function(I){return l.listRef(I,J)},id:e.$id+"_list",class:[e.cx("list"),z],style:G,role:"listbox","aria-multiselectable":"true","aria-label":l.listAriaLabel},e.ptm("list")),[(r(!0),h(N,null,pe(x,function(v,I){return r(),h(N,{key:l.getOptionRenderKey(v,l.getOptionIndex(I,O))},[l.isOptionGroup(v)?(r(),h("li",d({key:0,id:e.$id+"_"+l.getOptionIndex(I,O),style:{height:R?R+"px":void 0},class:e.cx("optionGroup"),role:"option"},{ref_for:!0},e.ptm("optionGroup")),[w(e.$slots,"optiongroup",{option:v.optionGroup,index:l.getOptionIndex(I,O)},function(){return[P(y(l.getOptionGroupLabel(v.optionGroup)),1)]})],16,Wt)):Ye((r(),h("li",d({key:1,id:e.$id+"_"+l.getOptionIndex(I,O),style:{height:R?R+"px":void 0},class:e.cx("option",{option:v,index:I,getItemOptions:O}),role:"option","aria-label":l.getOptionLabel(v),"aria-selected":l.isSelected(v),"aria-disabled":l.isOptionDisabled(v),"aria-setsize":l.ariaSetSize,"aria-posinset":l.getAriaPosInset(l.getOptionIndex(I,O)),onClick:function(D){return l.onOptionSelect(D,v,l.getOptionIndex(I,O),!0)},onMousemove:function(D){return l.onOptionMouseMove(D,l.getOptionIndex(I,O))}},{ref_for:!0},l.getCheckboxPTOptions(v,O,I,"option"),{"data-p-selected":l.isSelected(v),"data-p-focused":s.focusedOptionIndex===l.getOptionIndex(I,O),"data-p-disabled":l.isOptionDisabled(v)}),[k(b,{defaultValue:l.isSelected(v),binary:!0,tabindex:-1,variant:e.variant,unstyled:e.unstyled,pt:l.getCheckboxPTOptions(v,O,I,"pcOptionCheckbox"),formControl:{novalidate:!0}},{icon:T(function(M){return[e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon?(r(),L(H(e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon),{key:0,checked:M.checked,class:E(M.class)},null,8,["checked","class"])):M.checked?(r(),L(H(e.checkboxIcon?"span":"CheckIcon"),d({key:1,class:[M.class,be({},e.checkboxIcon,M.checked)]},{ref_for:!0},l.getCheckboxPTOptions(v,O,I,"pcOptionCheckbox.icon")),null,16,["class"])):g("",!0)]}),_:2},1032,["defaultValue","variant","unstyled","pt"]),w(e.$slots,"option",{option:v,selected:l.isSelected(v),index:l.getOptionIndex(I,O)},function(){return[c("span",d({ref_for:!0},e.ptm("optionLabel")),y(l.getOptionLabel(v)),17)]})],16,Yt)),[[Q]])],64)}),128)),s.filterValue&&(!x||x&&x.length===0)?(r(),h("li",d({key:0,class:e.cx("emptyMessage"),role:"option"},e.ptm("emptyMessage")),[w(e.$slots,"emptyfilter",{},function(){return[P(y(l.emptyFilterMessageText),1)]})],16)):!e.options||e.options&&e.options.length===0?(r(),h("li",d({key:1,class:e.cx("emptyMessage"),role:"option"},e.ptm("emptyMessage")),[w(e.$slots,"empty",{},function(){return[P(y(l.emptyMessageText),1)]})],16)):g("",!0)],16,Jt)]}),_:2},[e.$slots.loader?{name:"loader",fn:T(function(m){var z=m.options;return[w(e.$slots,"loader",{options:z})]}),key:"0"}:void 0]),1040,["items","style","disabled","pt"])],16),w(e.$slots,"footer",{value:e.d_value,options:l.visibleOptions}),!e.options||e.options&&e.options.length===0?(r(),h("span",d({key:1,role:"status","aria-live":"polite",class:"p-hidden-accessible"},e.ptm("hiddenEmptyMessage"),{"data-p-hidden-accessible":!0}),y(l.emptyMessageText),17)):g("",!0),c("span",d({role:"status","aria-live":"polite",class:"p-hidden-accessible"},e.ptm("hiddenSelectedMessage"),{"data-p-hidden-accessible":!0}),y(l.selectedMessageText),17),c("span",d({ref:"lastHiddenFocusableElementOnOverlay",role:"presentation","aria-hidden":"true",class:"p-hidden-accessible p-hidden-focusable",tabindex:0,onFocus:t[4]||(t[4]=function(){return l.onLastHiddenFocus&&l.onLastHiddenFocus.apply(l,arguments)})},e.ptm("hiddenLastFocusableEl"),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16)],16,qt)):g("",!0)]}),_:3},16,["onEnter","onAfterEnter","onLeave","onAfterLeave"])]}),_:3},8,["appendTo"])],16,Gt)}Oe.render=Qt;function Zt(e){const t=F([]),i=F([]),n=F(0),s=F(!1),l=F(""),p=Xe({page:1,pageSize:10,search:"",filters:{},sortField:"code",sortOrder:1});let f=0;async function b(){const V=++f;s.value=!0,l.value="";try{const K=await ne.list(e,{...p,filters:{...p.filters}});if(V!==f)return;t.value=K.items,i.value=K.all,n.value=K.total}catch(K){V===f&&(l.value=le(K))}finally{V===f&&(s.value=!1)}}Qe(p,b,{deep:!0}),Ze(b);function B(){p.search="",p.filters={},p.page=1}async function Y(V){const K=await ne.save(e,V);return await b(),K}async function q(V){await ne.remove(e,V),p.page>1&&t.value.length===1&&p.page--,await b()}return{rows:t,all:i,total:n,loading:s,error:l,query:p,load:b,reset:B,save:Y,remove:q,simulateError:ne.simulateError}}const Xt={class:"page-heading"},_t={class:"eyebrow"},ei={class:"panel"},ti={class:"panel-top"},ii={class:"panel-title"},ni={class:"count-pill"},li={class:"toolbar-actions"},si={class:"filters"},oi={class:"search-field"},ai={key:0,class:"advanced-filters"},ri={class:"row-actions"},di=["title","aria-label","onClick"],ui=["title","aria-label","onClick"],ci=["title","aria-label","onClick"],pi=["title","aria-label","onClick"],hi={class:"page-footnote"},fi={key:0,class:"field-error",role:"alert"},Ci=_e({__name:"ModuleListView",props:{module:{}},setup(e){const t=e,i=et(t.module),{t:n}=tt(),s=it();function l(S){s.push("/"+t.module+"/"+S.id)}const p=nt(),f=yt(),b=Ot(),{rows:B,all:Y,total:q,loading:V,error:K,query:C,load:Q,reset:m,save:z,remove:J,simulateError:x}=Zt(t.module),O=F([...i.columns]),G=F(!1),R=F(!1),v=F(!1),I=F({id:"",code:"",name:"",status:"draft"}),M=F({}),D=F(""),se=F(0),Ie=ot(()=>[0,400,401,403,404,409,422,429,500,503].map(S=>({value:S,label:S?String(S):n("normal")})));function ce(S){I.value=S?{...S}:{id:"",code:"",name:"",status:"draft"},M.value={},D.value="",G.value=!0}async function ke(S){R.value=!0,D.value="";try{await z(S),G.value=!1,f.success("success")}catch(a){D.value=le(a),M.value=a instanceof at?a.fields:{}}finally{R.value=!1}}function Se(S,a){b(async()=>{try{await z({...S,status:a}),f.success("success")}catch(u){f.error(le(u))}})}function we(S){b(async()=>{try{await J(S.id),f.success("success")}catch(a){f.error(le(a))}})}function Ce(){It(Y.value,O.value,O.value.map(S=>n(S)),t.module)}function oe(){C.page=1}return(S,a)=>(r(),h("section",null,[c("div",Xt,[c("div",null,[c("div",_t,y(o(n)("workspace"))+" / "+y(o(n)("modules."+e.module)),1),c("h1",null,y(o(n)("modules."+e.module)),1),c("p",null,y(o(n)("subtitle")),1)]),o(p).can(e.module,"create")?(r(),L(Z,{key:0,label:o(n)("create"),icon:"pi pi-plus",onClick:a[0]||(a[0]=u=>ce())},null,8,["label"])):g("",!0)]),c("div",ei,[c("div",ti,[c("div",ii,[c("h2",null,y(o(n)("modules."+e.module)),1),c("span",ni,y(o(q)),1)]),c("div",li,[k(Z,{label:o(n)("export"),icon:"pi pi-download",severity:"secondary",outlined:"",onClick:Ce},null,8,["label"]),k(Z,{"aria-label":o(n)("refresh"),icon:"pi pi-refresh",severity:"secondary",text:"",onClick:o(Q)},null,8,["aria-label","onClick"]),k(Z,{"aria-label":o(n)("more"),icon:"pi pi-ellipsis-h",severity:"secondary",text:"",onClick:a[1]||(a[1]=u=>v.value=!v.value)},null,8,["aria-label"])])]),c("div",si,[c("div",oi,[a[12]||(a[12]=c("i",{class:"pi pi-search"},null,-1)),k(o(ge),{modelValue:o(C).search,"onUpdate:modelValue":[a[2]||(a[2]=u=>o(C).search=u),oe],placeholder:o(n)("search"),"aria-label":o(n)("search")},null,8,["modelValue","placeholder","aria-label"])]),k(o(de),{modelValue:o(C).filters.department,"onUpdate:modelValue":a[3]||(a[3]=u=>o(C).filters.department=u),options:o(lt),placeholder:o(n)("department"),"show-clear":"",onChange:oe},null,8,["modelValue","options","placeholder"]),k(o(de),{modelValue:o(C).filters.status,"onUpdate:modelValue":a[4]||(a[4]=u=>o(C).filters.status=u),options:["active","pending","expired","draft","approved","rejected","terminated"].map(u=>({value:u,label:o(n)(u)})),"option-label":"label","option-value":"value",placeholder:o(n)("status"),"show-clear":"",onChange:oe},null,8,["modelValue","options","placeholder"]),k(Z,{"aria-label":o(n)("reset"),icon:"pi pi-filter-slash",text:"",severity:"secondary",onClick:o(m)},null,8,["aria-label","onClick"])]),v.value?(r(),h("div",ai,[c("label",null,[P(y(o(n)("columns")),1),k(o(Oe),{modelValue:O.value,"onUpdate:modelValue":a[5]||(a[5]=u=>O.value=u),options:o(i).columns.map(u=>({value:u,label:o(n)(u)})),"option-label":"label","option-value":"value",display:"chip"},null,8,["modelValue","options"])]),c("label",null,[P(y(o(n)("simulate")),1),k(o(de),{modelValue:se.value,"onUpdate:modelValue":a[6]||(a[6]=u=>se.value=u),options:Ie.value,"option-label":"label","option-value":"value",onChange:a[7]||(a[7]=u=>{o(x)(se.value),o(Q)()})},null,8,["modelValue","options"])])])):g("",!0),k(vt,{rows:o(B),columns:O.value,total:o(q),page:o(C).page,"page-size":o(C).pageSize,loading:o(V),error:o(K),onPage:a[8]||(a[8]=u=>{o(C).page=u.page+1,o(C).pageSize=u.rows}),onSort:a[9]||(a[9]=u=>{o(C).sortField=u.sortField||"code",o(C).sortOrder=u.sortOrder||1}),onView:l,onReset:o(m),onRetry:o(Q)},{actions:T(({row:u})=>[c("div",ri,[c("button",{class:"icon-button",title:o(n)("view"),"aria-label":o(n)("view"),onClick:ae=>l(u)},[...a[13]||(a[13]=[c("i",{class:"pi pi-eye"},null,-1)])],8,di),o(p).can(e.module,"edit")?(r(),h("button",{key:0,class:"icon-button",title:o(n)("edit"),"aria-label":o(n)("edit"),onClick:ae=>ce(u)},[...a[14]||(a[14]=[c("i",{class:"pi pi-pencil"},null,-1)])],8,ui)):g("",!0),u.status==="pending"&&o(p).can(e.module,"approve")?(r(),h("button",{key:1,class:"icon-button",title:o(n)("approve"),"aria-label":o(n)("approve"),onClick:ae=>Se(u,"approved")},[...a[15]||(a[15]=[c("i",{class:"pi pi-check"},null,-1)])],8,ci)):g("",!0),o(p).can(e.module,"delete")?(r(),h("button",{key:2,class:"icon-button danger-text",title:o(n)("delete"),"aria-label":o(n)("delete"),onClick:ae=>we(u)},[...a[16]||(a[16]=[c("i",{class:"pi pi-trash"},null,-1)])],8,pi)):g("",!0)])]),_:1},8,["rows","columns","total","page","page-size","loading","error","onReset","onRetry"])]),c("p",hi,[a[17]||(a[17]=c("i",{class:"pi pi-shield"},null,-1)),P(" "+y(o(n)("demo")),1)]),k(o(st),{visible:G.value,"onUpdate:visible":a[11]||(a[11]=u=>G.value=u),modal:"",header:o(n)(I.value.id?"edit":"create"),style:{width:"740px"},breakpoints:{"800px":"95vw"}},{default:T(()=>[D.value?(r(),h("p",fi,y(o(n)(D.value)),1)):g("",!0),k(gt,{record:I.value,fields:o(i).fields,busy:R.value,"server-errors":M.value,onSave:ke,onCancel:a[10]||(a[10]=u=>G.value=!1)},null,8,["record","fields","busy","server-errors"])]),_:1},8,["visible","header"])]))}});export{Ci as _};
