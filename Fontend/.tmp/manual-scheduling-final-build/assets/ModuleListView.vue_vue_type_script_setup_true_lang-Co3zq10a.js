import{Y as be,bn as Ce,av as Le,a2 as J,o as r,c as p,V as w,J as d,x as L,ak as R,g as b,t as g,aM as Fe,aI as Ve,$ as xe,a0 as Ke,Z as Me,ac as H,a6 as Te,aN as De,a8 as Ae,aO as Z,aP as _,a5 as Ee,ag as Pe,ad as ze,ae as Re,af as $e,ah as oe,ai as He,aE as B,aQ as Be,aR as Ge,aT as Ue,aU as j,q as M,aj as je,b as c,F as G,e as D,v as ce,h as I,s as x,n as T,al as Ne,ao as qe,an as We,B as Je,d as Ye,bo as Qe,u as Xe,j as Ze,p as _e,r as P,f as o,_ as W,aX as et,M as tt,i as it,G as ae,U as nt}from"./index-U4DVlIr9.js";import{a as lt,c as st,d as ot,e as at,b as rt,C as dt,O as ut,s as re}from"./index-D59gOEv3.js";import{c as ct}from"./index-D2J56dn6.js";import{s as ge,a as pt}from"./index-CkibUOga.js";import{_ as ht}from"./AppDataTable.vue_vue_type_script_setup_true_lang-Cg8rgm7i.js";import{_ as ft}from"./AppForm.vue_vue_type_script_setup_true_lang-CctMEcep.js";import{u as mt}from"./useRecords-C4gor75p.js";import{u as bt}from"./useToast-BN4CTyCQ.js";import{u as gt}from"./useConfirm-j4pOkShl.js";import{e as vt}from"./export-BblXOGSb.js";var yt=`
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
`,Ot={root:"p-chip p-component",image:"p-chip-image",icon:"p-chip-icon",label:"p-chip-label",removeIcon:"p-chip-remove-icon"},It=be.extend({name:"chip",style:yt,classes:Ot}),kt={name:"BaseChip",extends:Le,props:{label:{type:[String,Number],default:null},icon:{type:String,default:null},image:{type:String,default:null},removable:{type:Boolean,default:!1},removeIcon:{type:String,default:void 0}},style:It,provide:function(){return{$pcChip:this,$parentInstance:this}}},ve={name:"Chip",extends:kt,inheritAttrs:!1,emits:["remove"],data:function(){return{visible:!0}},methods:{onKeydown:function(t){(t.key==="Enter"||t.key==="Backspace")&&this.close(t)},close:function(t){this.visible=!1,this.$emit("remove",t)}},computed:{dataP:function(){return J({removable:this.removable})}},components:{TimesCircleIcon:Ce}},St=["aria-label","data-p"],wt=["src"];function Ct(e,t,i,n,s,l){return s.visible?(r(),p("div",d({key:0,class:e.cx("root"),"aria-label":e.label},e.ptmi("root"),{"data-p":l.dataP}),[w(e.$slots,"default",{},function(){return[e.image?(r(),p("img",d({key:0,src:e.image},e.ptm("image"),{class:e.cx("image")}),null,16,wt)):e.$slots.icon?(r(),L(R(e.$slots.icon),d({key:1,class:e.cx("icon")},e.ptm("icon")),null,16,["class"])):e.icon?(r(),p("span",d({key:2,class:[e.cx("icon"),e.icon]},e.ptm("icon")),null,16)):b("",!0),e.label!==null?(r(),p("div",d({key:3,class:e.cx("label")},e.ptm("label")),g(e.label),17)):b("",!0)]}),e.removable?w(e.$slots,"removeicon",{key:0,removeCallback:l.close,keydownCallback:l.onKeydown},function(){return[(r(),L(R(e.removeIcon?"span":"TimesCircleIcon"),d({class:[e.cx("removeIcon"),e.removeIcon],onClick:l.close,onKeydown:l.onKeydown},e.ptm("removeIcon")),null,16,["class","onClick","onKeydown"]))]}):b("",!0)],16,St)):b("",!0)}ve.render=Ct;var Lt=`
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
`,Ft={root:function(t){var i=t.props;return{position:i.appendTo==="self"?"relative":void 0}}},Vt={root:function(t){var i=t.instance,n=t.props;return["p-multiselect p-component p-inputwrapper",{"p-multiselect-display-chip":n.display==="chip","p-disabled":n.disabled,"p-invalid":i.$invalid,"p-variant-filled":i.$variant==="filled","p-focus":i.focused,"p-inputwrapper-filled":i.$filled,"p-inputwrapper-focus":i.focused||i.overlayVisible,"p-multiselect-open":i.overlayVisible,"p-multiselect-fluid":i.$fluid,"p-multiselect-sm p-inputfield-sm":n.size==="small","p-multiselect-lg p-inputfield-lg":n.size==="large"}]},labelContainer:"p-multiselect-label-container",label:function(t){var i=t.instance,n=t.props;return["p-multiselect-label",{"p-placeholder":i.label===n.placeholder,"p-multiselect-label-empty":!n.placeholder&&!i.$filled}]},clearIcon:"p-multiselect-clear-icon",chipItem:"p-multiselect-chip-item",pcChip:"p-multiselect-chip",chipIcon:"p-multiselect-chip-icon",dropdown:"p-multiselect-dropdown",loadingIcon:"p-multiselect-loading-icon",dropdownIcon:"p-multiselect-dropdown-icon",overlay:"p-multiselect-overlay p-component",header:"p-multiselect-header",pcFilterContainer:"p-multiselect-filter-container",pcFilter:"p-multiselect-filter",listContainer:"p-multiselect-list-container",list:"p-multiselect-list",optionGroup:"p-multiselect-option-group",option:function(t){var i=t.instance,n=t.option,s=t.index,l=t.getItemOptions,f=t.props;return["p-multiselect-option",{"p-multiselect-option-selected":i.isSelected(n)&&f.highlightOnSelect,"p-focus":i.focusedOptionIndex===i.getOptionIndex(s,l),"p-disabled":i.isOptionDisabled(n)}]},emptyMessage:"p-multiselect-empty-message"},xt=be.extend({name:"multiselect",style:Lt,classes:Vt,inlineStyles:Ft}),Kt={name:"BaseMultiSelect",extends:pt,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,optionGroupLabel:null,optionGroupChildren:null,scrollHeight:{type:String,default:"14rem"},placeholder:String,inputId:{type:String,default:null},panelClass:{type:String,default:null},panelStyle:{type:null,default:null},overlayClass:{type:String,default:null},overlayStyle:{type:null,default:null},dataKey:null,showClear:{type:Boolean,default:!1},clearIcon:{type:String,default:void 0},resetFilterOnClear:{type:Boolean,default:!1},filter:Boolean,filterPlaceholder:String,filterLocale:String,filterMatchMode:{type:String,default:"contains"},filterFields:{type:Array,default:null},appendTo:{type:[String,Object],default:"body"},display:{type:String,default:"comma"},selectedItemsLabel:{type:String,default:null},maxSelectedLabels:{type:Number,default:null},selectionLimit:{type:Number,default:null},showToggleAll:{type:Boolean,default:!0},loading:{type:Boolean,default:!1},checkboxIcon:{type:String,default:void 0},dropdownIcon:{type:String,default:void 0},filterIcon:{type:String,default:void 0},loadingIcon:{type:String,default:void 0},removeTokenIcon:{type:String,default:void 0},chipIcon:{type:String,default:void 0},selectAll:{type:Boolean,default:null},resetFilterOnHide:{type:Boolean,default:!1},virtualScrollerOptions:{type:Object,default:null},autoOptionFocus:{type:Boolean,default:!1},autoFilterFocus:{type:Boolean,default:!1},focusOnHover:{type:Boolean,default:!0},highlightOnSelect:{type:Boolean,default:!1},filterMessage:{type:String,default:null},selectionMessage:{type:String,default:null},emptySelectionMessage:{type:String,default:null},emptyFilterMessage:{type:String,default:null},emptyMessage:{type:String,default:null},tabindex:{type:Number,default:0},ariaLabel:{type:String,default:null},ariaLabelledby:{type:String,default:null}},style:xt,provide:function(){return{$pcMultiSelect:this,$parentInstance:this}}};function Y(e){"@babel/helpers - typeof";return Y=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},Y(e)}function pe(e,t){var i=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);t&&(n=n.filter(function(s){return Object.getOwnPropertyDescriptor(e,s).enumerable})),i.push.apply(i,n)}return i}function he(e){for(var t=1;t<arguments.length;t++){var i=arguments[t]!=null?arguments[t]:{};t%2?pe(Object(i),!0).forEach(function(n){z(e,n,i[n])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(i)):pe(Object(i)).forEach(function(n){Object.defineProperty(e,n,Object.getOwnPropertyDescriptor(i,n))})}return e}function z(e,t,i){return(t=Mt(t))in e?Object.defineProperty(e,t,{value:i,enumerable:!0,configurable:!0,writable:!0}):e[t]=i,e}function Mt(e){var t=Tt(e,"string");return Y(t)=="symbol"?t:t+""}function Tt(e,t){if(Y(e)!="object"||!e)return e;var i=e[Symbol.toPrimitive];if(i!==void 0){var n=i.call(e,t);if(Y(n)!="object")return n;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function fe(e){return Pt(e)||Et(e)||At(e)||Dt()}function Dt(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function At(e,t){if(e){if(typeof e=="string")return de(e,t);var i={}.toString.call(e).slice(8,-1);return i==="Object"&&e.constructor&&(i=e.constructor.name),i==="Map"||i==="Set"?Array.from(e):i==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(i)?de(e,t):void 0}}function Et(e){if(typeof Symbol<"u"&&e[Symbol.iterator]!=null||e["@@iterator"]!=null)return Array.from(e)}function Pt(e){if(Array.isArray(e))return de(e)}function de(e,t){(t==null||t>e.length)&&(t=e.length);for(var i=0,n=Array(t);i<t;i++)n[i]=e[i];return n}var ye={name:"MultiSelect",extends:Kt,inheritAttrs:!1,emits:["change","focus","blur","before-show","before-hide","show","hide","filter","selectall-change"],inject:{$pcFluid:{default:null}},outsideClickListener:null,scrollHandler:null,resizeListener:null,overlay:null,list:null,virtualScroller:null,startRangeIndex:-1,searchTimeout:null,searchValue:"",selectOnFocus:!1,data:function(){return{clicked:!1,focused:!1,focusedOptionIndex:-1,filterValue:null,overlayVisible:!1}},watch:{options:function(){this.autoUpdateModel()}},mounted:function(){this.autoUpdateModel()},beforeUnmount:function(){this.unbindOutsideClickListener(),this.unbindResizeListener(),this.scrollHandler&&(this.scrollHandler.destroy(),this.scrollHandler=null),this.overlay&&(oe.clear(this.overlay),this.overlay=null)},methods:{getOptionIndex:function(t,i){return this.virtualScrollerDisabled?t:i&&i(t).index},getOptionLabel:function(t){return this.optionLabel?j(t,this.optionLabel):t},getOptionValue:function(t){return this.optionValue?j(t,this.optionValue):t},getOptionRenderKey:function(t,i){return this.dataKey?j(t,this.dataKey):this.getOptionLabel(t)+"_".concat(i)},getHeaderCheckboxPTOptions:function(t){return this.ptm(t,{context:{selected:this.allSelected}})},getCheckboxPTOptions:function(t,i,n,s){return this.ptm(s,{context:{selected:this.isSelected(t),focused:this.focusedOptionIndex===this.getOptionIndex(n,i),disabled:this.isOptionDisabled(t)}})},isOptionDisabled:function(t){return this.maxSelectionLimitReached&&!this.isSelected(t)?!0:this.optionDisabled?j(t,this.optionDisabled):!1},isOptionGroup:function(t){return!!(this.optionGroupLabel&&t.optionGroup&&t.group)},getOptionGroupLabel:function(t){return j(t,this.optionGroupLabel)},getOptionGroupChildren:function(t){return j(t,this.optionGroupChildren)},getAriaPosInset:function(t){var i=this;return(this.optionGroupLabel?t-this.visibleOptions.slice(0,t).filter(function(n){return i.isOptionGroup(n)}).length:t)+1},show:function(t){this.$emit("before-show"),this.overlayVisible=!0,this.focusedOptionIndex=this.focusedOptionIndex!==-1?this.focusedOptionIndex:this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex(),t&&B(this.$refs.focusInput)},hide:function(t){var i=this,n=function(){i.$emit("before-hide"),i.overlayVisible=!1,i.clicked=!1,i.focusedOptionIndex=-1,i.searchValue="",i.resetFilterOnHide&&(i.filterValue=null),t&&B(i.$refs.focusInput)};setTimeout(function(){n()},0)},onFocus:function(t){this.disabled||(this.focused=!0,this.overlayVisible&&(this.focusedOptionIndex=this.focusedOptionIndex!==-1?this.focusedOptionIndex:this.autoOptionFocus?this.findFirstFocusedOptionIndex():this.findSelectedOptionIndex(),!this.autoFilterFocus&&this.scrollInView(this.focusedOptionIndex)),this.$emit("focus",t))},onBlur:function(t){var i,n;this.clicked=!1,this.focused=!1,this.focusedOptionIndex=-1,this.searchValue="",this.$emit("blur",t),(i=(n=this.formField).onBlur)===null||i===void 0||i.call(n)},onKeyDown:function(t){var i=this;if(this.disabled){t.preventDefault();return}var n=t.metaKey||t.ctrlKey;switch(t.code){case"ArrowDown":this.onArrowDownKey(t);break;case"ArrowUp":this.onArrowUpKey(t);break;case"Home":this.onHomeKey(t);break;case"End":this.onEndKey(t);break;case"PageDown":this.onPageDownKey(t);break;case"PageUp":this.onPageUpKey(t);break;case"Enter":case"NumpadEnter":case"Space":this.onEnterKey(t);break;case"Escape":this.onEscapeKey(t);break;case"Tab":this.onTabKey(t);break;case"ShiftLeft":case"ShiftRight":this.onShiftKey(t);break;default:if(t.code==="KeyA"&&n){var s=this.visibleOptions.filter(function(l){return i.isValidOption(l)}).map(function(l){return i.getOptionValue(l)});this.updateModel(t,s),t.preventDefault();break}!n&&Ue(t.key)&&(!this.overlayVisible&&this.show(),this.searchOptions(t),t.preventDefault());break}this.clicked=!1},onContainerClick:function(t){this.disabled||this.loading||t.target.tagName==="INPUT"||t.target.getAttribute("data-pc-section")==="clearicon"||t.target.closest('[data-pc-section="clearicon"]')||((!this.overlay||!this.overlay.contains(t.target))&&(this.overlayVisible?this.hide(!0):this.show(!0)),this.clicked=!0)},onClearClick:function(t){this.updateModel(t,[]),this.resetFilterOnClear&&(this.filterValue=null)},onFirstHiddenFocus:function(t){var i=t.relatedTarget===this.$refs.focusInput?Ge(this.overlay,':not([data-p-hidden-focusable="true"])'):this.$refs.focusInput;B(i)},onLastHiddenFocus:function(t){var i=t.relatedTarget===this.$refs.focusInput?Be(this.overlay,':not([data-p-hidden-focusable="true"])'):this.$refs.focusInput;B(i)},onOptionSelect:function(t,i){var n=this,s=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1,l=arguments.length>3&&arguments[3]!==void 0?arguments[3]:!1;if(!(this.disabled||this.isOptionDisabled(i))){var f=this.isSelected(i),v=null;f?v=this.d_value.filter(function(k){return!_(k,n.getOptionValue(i),n.equalityKey)}):v=[].concat(fe(this.d_value||[]),[this.getOptionValue(i)]),this.updateModel(t,v),s!==-1&&(this.focusedOptionIndex=s),l&&B(this.$refs.focusInput)}},onOptionMouseMove:function(t,i){this.focusOnHover&&this.changeFocusedOptionIndex(t,i)},onOptionSelectRange:function(t){var i=this,n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:-1,s=arguments.length>2&&arguments[2]!==void 0?arguments[2]:-1;if(n===-1&&(n=this.findNearestSelectedOptionIndex(s,!0)),s===-1&&(s=this.findNearestSelectedOptionIndex(n)),n!==-1&&s!==-1){var l=Math.min(n,s),f=Math.max(n,s),v=this.visibleOptions.slice(l,f+1).filter(function(k){return i.isValidOption(k)}).map(function(k){return i.getOptionValue(k)});this.updateModel(t,v)}},onFilterChange:function(t){var i=t.target.value;this.filterValue=i,this.focusedOptionIndex=-1,this.$emit("filter",{originalEvent:t,value:i}),!this.virtualScrollerDisabled&&this.virtualScroller.scrollToIndex(0)},onFilterKeyDown:function(t){switch(t.code){case"ArrowDown":this.onArrowDownKey(t);break;case"ArrowUp":this.onArrowUpKey(t,!0);break;case"ArrowLeft":case"ArrowRight":this.onArrowLeftKey(t,!0);break;case"Home":this.onHomeKey(t,!0);break;case"End":this.onEndKey(t,!0);break;case"Enter":case"NumpadEnter":this.onEnterKey(t);break;case"Escape":this.onEscapeKey(t);break;case"Tab":this.onTabKey(t,!0);break}},onFilterBlur:function(){this.focusedOptionIndex=-1},onFilterUpdated:function(){this.overlayVisible&&this.alignOverlay()},onOverlayClick:function(t){ut.emit("overlay-click",{originalEvent:t,target:this.$el})},onOverlayKeyDown:function(t){switch(t.code){case"Escape":this.onEscapeKey(t);break}},onArrowDownKey:function(t){if(!this.overlayVisible)this.show();else{var i=this.focusedOptionIndex!==-1?this.findNextOptionIndex(this.focusedOptionIndex):this.clicked?this.findFirstOptionIndex():this.findFirstFocusedOptionIndex();t.shiftKey&&this.onOptionSelectRange(t,this.startRangeIndex,i),this.changeFocusedOptionIndex(t,i)}t.preventDefault()},onArrowUpKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;if(t.altKey&&!i)this.focusedOptionIndex!==-1&&this.onOptionSelect(t,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(),t.preventDefault();else{var n=this.focusedOptionIndex!==-1?this.findPrevOptionIndex(this.focusedOptionIndex):this.clicked?this.findLastOptionIndex():this.findLastFocusedOptionIndex();t.shiftKey&&this.onOptionSelectRange(t,n,this.startRangeIndex),this.changeFocusedOptionIndex(t,n),!this.overlayVisible&&this.show(),t.preventDefault()}},onArrowLeftKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;i&&(this.focusedOptionIndex=-1)},onHomeKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;if(i){var n=t.currentTarget;t.shiftKey?n.setSelectionRange(0,t.target.selectionStart):(n.setSelectionRange(0,0),this.focusedOptionIndex=-1)}else{var s=t.metaKey||t.ctrlKey,l=this.findFirstOptionIndex();t.shiftKey&&s&&this.onOptionSelectRange(t,l,this.startRangeIndex),this.changeFocusedOptionIndex(t,l),!this.overlayVisible&&this.show()}t.preventDefault()},onEndKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;if(i){var n=t.currentTarget;if(t.shiftKey)n.setSelectionRange(t.target.selectionStart,n.value.length);else{var s=n.value.length;n.setSelectionRange(s,s),this.focusedOptionIndex=-1}}else{var l=t.metaKey||t.ctrlKey,f=this.findLastOptionIndex();t.shiftKey&&l&&this.onOptionSelectRange(t,this.startRangeIndex,f),this.changeFocusedOptionIndex(t,f),!this.overlayVisible&&this.show()}t.preventDefault()},onPageUpKey:function(t){this.scrollInView(0),t.preventDefault()},onPageDownKey:function(t){this.scrollInView(this.visibleOptions.length-1),t.preventDefault()},onEnterKey:function(t){this.overlayVisible?this.focusedOptionIndex!==-1&&(t.shiftKey?this.onOptionSelectRange(t,this.focusedOptionIndex):this.onOptionSelect(t,this.visibleOptions[this.focusedOptionIndex])):(this.focusedOptionIndex=-1,this.onArrowDownKey(t)),t.preventDefault()},onEscapeKey:function(t){this.overlayVisible&&(this.hide(!0),t.stopPropagation()),t.preventDefault()},onTabKey:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;i||(this.overlayVisible&&this.hasFocusableElements()?(B(t.shiftKey?this.$refs.lastHiddenFocusableElementOnOverlay:this.$refs.firstHiddenFocusableElementOnOverlay),t.preventDefault()):(this.focusedOptionIndex!==-1&&this.onOptionSelect(t,this.visibleOptions[this.focusedOptionIndex]),this.overlayVisible&&this.hide(this.filter)))},onShiftKey:function(){this.startRangeIndex=this.focusedOptionIndex},onOverlayEnter:function(t){oe.set("overlay",t,this.$primevue.config.zIndex.overlay),He(t,{position:"absolute",top:"0"}),this.alignOverlay(),this.scrollInView(),this.autoFilterFocus&&B(this.$refs.filterInput.$el),this.autoUpdateModel(),this.$attrSelector&&t.setAttribute(this.$attrSelector,"")},onOverlayAfterEnter:function(){this.bindOutsideClickListener(),this.bindScrollListener(),this.bindResizeListener(),this.$emit("show")},onOverlayLeave:function(t){t.style.pointerEvents="none",this.unbindOutsideClickListener(),this.unbindScrollListener(),this.unbindResizeListener(),this.$emit("hide"),this.overlay=null},onOverlayAfterLeave:function(t){oe.clear(t)},alignOverlay:function(){this.appendTo==="self"?ze(this.overlay,this.$el):(this.overlay.style.minWidth=Re(this.$el)+"px",$e(this.overlay,this.$el))},bindOutsideClickListener:function(){var t=this;this.outsideClickListener||(this.outsideClickListener=function(i){t.overlayVisible&&t.isOutsideClicked(i)&&t.hide()},document.addEventListener("click",this.outsideClickListener,!0))},unbindOutsideClickListener:function(){this.outsideClickListener&&(document.removeEventListener("click",this.outsideClickListener,!0),this.outsideClickListener=null)},bindScrollListener:function(){var t=this;this.scrollHandler||(this.scrollHandler=new dt(this.$refs.container,function(){t.overlayVisible&&t.hide()})),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var t=this;this.resizeListener||(this.resizeListener=function(){t.overlayVisible&&!Pe()&&t.hide()},window.addEventListener("resize",this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&(window.removeEventListener("resize",this.resizeListener),this.resizeListener=null)},isOutsideClicked:function(t){return!(this.$el.isSameNode(t.target)||this.$el.contains(t.target)||this.overlay&&this.overlay.contains(t.target))},getLabelByValue:function(t){var i=this,n=this.optionGroupLabel?this.flatOptions(this.options):this.options||[],s=n.find(function(l){return!i.isOptionGroup(l)&&_(i.getOptionValue(l),t,i.equalityKey)});return this.getOptionLabel(s)},getSelectedItemsLabel:function(){var t=/{(.*?)}/,i=this.selectedItemsLabel||this.$primevue.config.locale.selectionMessage;return t.test(i)?i.replace(i.match(t)[0],this.d_value.length+""):i},onToggleAll:function(t){var i=this;if(this.selectAll!==null)this.$emit("selectall-change",{originalEvent:t,checked:!this.allSelected});else{var n=this.allSelected?[]:this.visibleOptions.filter(function(s){return i.isValidOption(s)}).map(function(s){return i.getOptionValue(s)});this.updateModel(t,n)}},removeOption:function(t,i){var n=this;t.stopPropagation();var s=this.d_value.filter(function(l){return!_(l,i,n.equalityKey)});this.updateModel(t,s)},clearFilter:function(){this.filterValue=null},hasFocusableElements:function(){return Ee(this.overlay,':not([data-p-hidden-focusable="true"])').length>0},isOptionMatched:function(t){var i;return this.isValidOption(t)&&typeof this.getOptionLabel(t)=="string"&&((i=this.getOptionLabel(t))===null||i===void 0?void 0:i.toLocaleLowerCase(this.filterLocale).startsWith(this.searchValue.toLocaleLowerCase(this.filterLocale)))},isValidOption:function(t){return H(t)&&!(this.isOptionDisabled(t)||this.isOptionGroup(t))},isValidSelectedOption:function(t){return this.isValidOption(t)&&this.isSelected(t)},isEquals:function(t,i){return _(t,i,this.equalityKey)},isSelected:function(t){var i=this,n=this.getOptionValue(t);return(this.d_value||[]).some(function(s){return i.isEquals(s,n)})},findFirstOptionIndex:function(){var t=this;return this.visibleOptions.findIndex(function(i){return t.isValidOption(i)})},findLastOptionIndex:function(){var t=this;return Z(this.visibleOptions,function(i){return t.isValidOption(i)})},findNextOptionIndex:function(t){var i=this,n=t<this.visibleOptions.length-1?this.visibleOptions.slice(t+1).findIndex(function(s){return i.isValidOption(s)}):-1;return n>-1?n+t+1:t},findPrevOptionIndex:function(t){var i=this,n=t>0?Z(this.visibleOptions.slice(0,t),function(s){return i.isValidOption(s)}):-1;return n>-1?n:t},findSelectedOptionIndex:function(){var t=this;if(this.$filled){for(var i=function(){var f=t.d_value[s],v=t.visibleOptions.findIndex(function(k){return t.isValidSelectedOption(k)&&t.isEquals(f,t.getOptionValue(k))});if(v>-1)return{v}},n,s=this.d_value.length-1;s>=0;s--)if(n=i(),n)return n.v}return-1},findFirstSelectedOptionIndex:function(){var t=this;return this.$filled?this.visibleOptions.findIndex(function(i){return t.isValidSelectedOption(i)}):-1},findLastSelectedOptionIndex:function(){var t=this;return this.$filled?Z(this.visibleOptions,function(i){return t.isValidSelectedOption(i)}):-1},findNextSelectedOptionIndex:function(t){var i=this,n=this.$filled&&t<this.visibleOptions.length-1?this.visibleOptions.slice(t+1).findIndex(function(s){return i.isValidSelectedOption(s)}):-1;return n>-1?n+t+1:-1},findPrevSelectedOptionIndex:function(t){var i=this,n=this.$filled&&t>0?Z(this.visibleOptions.slice(0,t),function(s){return i.isValidSelectedOption(s)}):-1;return n>-1?n:-1},findNearestSelectedOptionIndex:function(t){var i=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,n=-1;return this.$filled&&(i?(n=this.findPrevSelectedOptionIndex(t),n=n===-1?this.findNextSelectedOptionIndex(t):n):(n=this.findNextSelectedOptionIndex(t),n=n===-1?this.findPrevSelectedOptionIndex(t):n)),n>-1?n:t},findFirstFocusedOptionIndex:function(){var t=this.findFirstSelectedOptionIndex();return t<0?this.findFirstOptionIndex():t},findLastFocusedOptionIndex:function(){var t=this.findSelectedOptionIndex();return t<0?this.findLastOptionIndex():t},searchOptions:function(t){var i=this;this.searchValue=(this.searchValue||"")+t.key;var n=-1;H(this.searchValue)&&(this.focusedOptionIndex!==-1?(n=this.visibleOptions.slice(this.focusedOptionIndex).findIndex(function(s){return i.isOptionMatched(s)}),n=n===-1?this.visibleOptions.slice(0,this.focusedOptionIndex).findIndex(function(s){return i.isOptionMatched(s)}):n+this.focusedOptionIndex):n=this.visibleOptions.findIndex(function(s){return i.isOptionMatched(s)}),n===-1&&this.focusedOptionIndex===-1&&(n=this.findFirstFocusedOptionIndex()),n!==-1&&this.changeFocusedOptionIndex(t,n)),this.searchTimeout&&clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(function(){i.searchValue="",i.searchTimeout=null},500)},changeFocusedOptionIndex:function(t,i){this.focusedOptionIndex!==i&&(this.focusedOptionIndex=i,this.scrollInView(),this.selectOnFocus&&this.onOptionSelect(t,this.visibleOptions[i]))},scrollInView:function(){var t=this,i=arguments.length>0&&arguments[0]!==void 0?arguments[0]:-1;this.$nextTick(function(){var n=i!==-1?"".concat(t.$id,"_").concat(i):t.focusedOptionId,s=Ae(t.list,'li[id="'.concat(n,'"]'));s?s.scrollIntoView&&s.scrollIntoView({block:"nearest",inline:"nearest"}):t.virtualScrollerDisabled||t.virtualScroller&&t.virtualScroller.scrollToIndex(i!==-1?i:t.focusedOptionIndex)})},autoUpdateModel:function(){if(this.autoOptionFocus&&(this.focusedOptionIndex=this.findFirstFocusedOptionIndex()),this.selectOnFocus&&this.autoOptionFocus&&!this.$filled){var t=this.getOptionValue(this.visibleOptions[this.focusedOptionIndex]);this.updateModel(null,[t])}},updateModel:function(t,i){this.writeValue(i,t),this.$emit("change",{originalEvent:t,value:i})},flatOptions:function(t){var i=this;return(t||[]).reduce(function(n,s,l){var f=i.getOptionGroupChildren(s);return f&&Array.isArray(f)?(n.push({optionGroup:s,group:!0,index:l}),f.forEach(function(v){return n.push(v)})):n.push(s),n},[])},overlayRef:function(t){this.overlay=t},listRef:function(t,i){this.list=t,i&&i(t)},virtualScrollerRef:function(t){this.virtualScroller=t}},computed:{visibleOptions:function(){var t=this,i=this.optionGroupLabel?this.flatOptions(this.options):this.options||[];if(this.filterValue){var n=De.filter(i,this.searchFields,this.filterValue,this.filterMatchMode,this.filterLocale);if(this.optionGroupLabel){var s=this.options||[],l=[];return s.forEach(function(f){var v=t.getOptionGroupChildren(f),k=v.filter(function(N){return n.includes(N)});k.length>0&&l.push(he(he({},f),{},z({},typeof t.optionGroupChildren=="string"?t.optionGroupChildren:"items",fe(k))))}),this.flatOptions(l)}return n}return i},label:function(){var t;if(this.d_value&&this.d_value.length)if(this.loading&&(!this.options||this.options.length===0))t=this.placeholder;else{if(H(this.maxSelectedLabels)&&this.d_value.length>this.maxSelectedLabels)return this.getSelectedItemsLabel();t="";for(var i=0;i<this.d_value.length;i++)i!==0&&(t+=", "),t+=this.getLabelByValue(this.d_value[i])}else t=this.placeholder;return t},chipSelectedItems:function(){return H(this.maxSelectedLabels)&&this.d_value&&this.d_value.length>this.maxSelectedLabels},allSelected:function(){var t=this;return this.selectAll!==null?this.selectAll:H(this.visibleOptions)&&this.visibleOptions.every(function(i){return t.isOptionGroup(i)||t.isOptionDisabled(i)||t.isSelected(i)})},hasSelectedOption:function(){return this.$filled},equalityKey:function(){return this.optionValue?null:this.dataKey},searchFields:function(){return this.filterFields||[this.optionLabel]},maxSelectionLimitReached:function(){return this.selectionLimit&&this.d_value&&this.d_value.length===this.selectionLimit},filterResultMessageText:function(){return H(this.visibleOptions)?this.filterMessageText.replaceAll("{0}",this.visibleOptions.length):this.emptyFilterMessageText},filterMessageText:function(){return this.filterMessage||this.$primevue.config.locale.searchMessage||""},emptyFilterMessageText:function(){return this.emptyFilterMessage||this.$primevue.config.locale.emptySearchMessage||this.$primevue.config.locale.emptyFilterMessage||""},emptyMessageText:function(){return this.emptyMessage||this.$primevue.config.locale.emptyMessage||""},selectionMessageText:function(){return this.selectionMessage||this.$primevue.config.locale.selectionMessage||""},emptySelectionMessageText:function(){return this.emptySelectionMessage||this.$primevue.config.locale.emptySelectionMessage||""},selectedMessageText:function(){return this.$filled?this.selectionMessageText.replaceAll("{0}",this.d_value.length):this.emptySelectionMessageText},focusedOptionId:function(){return this.focusedOptionIndex!==-1?"".concat(this.$id,"_").concat(this.focusedOptionIndex):null},ariaSetSize:function(){var t=this;return this.visibleOptions.filter(function(i){return!t.isOptionGroup(i)}).length},toggleAllAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria[this.allSelected?"selectAll":"unselectAll"]:void 0},listAriaLabel:function(){return this.$primevue.config.locale.aria?this.$primevue.config.locale.aria.listLabel:void 0},virtualScrollerDisabled:function(){return!this.virtualScrollerOptions},hasFluid:function(){return Te(this.fluid)?!!this.$pcFluid:this.fluid},isClearIconVisible:function(){return this.showClear&&this.d_value&&this.d_value.length&&this.d_value!=null&&H(this.options)&&!this.disabled&&!this.loading},containerDataP:function(){return J(z({invalid:this.$invalid,disabled:this.disabled,focus:this.focused,fluid:this.$fluid,filled:this.$variant==="filled"},this.size,this.size))},labelDataP:function(){return J(z(z(z({placeholder:this.label===this.placeholder,clearable:this.showClear,disabled:this.disabled},this.size,this.size),"has-chip",this.display==="chip"&&this.d_value&&this.d_value.length&&(this.maxSelectedLabels?this.d_value.length<=this.maxSelectedLabels:!0)),"empty",!this.placeholder&&!this.$filled))},dropdownIconDataP:function(){return J(z({},this.size,this.size))},overlayDataP:function(){return J(z({},"portal-"+this.appendTo,"portal-"+this.appendTo))}},directives:{ripple:Me},components:{InputText:ge,Checkbox:ct,VirtualScroller:rt,Portal:Ke,Chip:ve,IconField:at,InputIcon:ot,TimesIcon:xe,SearchIcon:st,ChevronDownIcon:lt,SpinnerIcon:Ve,CheckIcon:Fe}};function Q(e){"@babel/helpers - typeof";return Q=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},Q(e)}function me(e,t,i){return(t=zt(t))in e?Object.defineProperty(e,t,{value:i,enumerable:!0,configurable:!0,writable:!0}):e[t]=i,e}function zt(e){var t=Rt(e,"string");return Q(t)=="symbol"?t:t+""}function Rt(e,t){if(Q(e)!="object"||!e)return e;var i=e[Symbol.toPrimitive];if(i!==void 0){var n=i.call(e,t);if(Q(n)!="object")return n;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}var $t=["data-p"],Ht=["id","disabled","placeholder","tabindex","aria-label","aria-labelledby","aria-expanded","aria-controls","aria-activedescendant","aria-invalid"],Bt=["data-p"],Gt={key:1},Ut=["data-p"],jt=["id","aria-label"],Nt=["id"],qt=["id","aria-label","aria-selected","aria-disabled","aria-setsize","aria-posinset","onClick","onMousemove","data-p-selected","data-p-focused","data-p-disabled"];function Wt(e,t,i,n,s,l){var f=M("Chip"),v=M("SpinnerIcon"),k=M("Checkbox"),N=M("InputText"),ee=M("SearchIcon"),X=M("InputIcon"),te=M("IconField"),ie=M("VirtualScroller"),C=M("Portal"),q=je("ripple");return r(),p("div",d({ref:"container",class:e.cx("root"),style:e.sx("root"),onClick:t[7]||(t[7]=function(){return l.onContainerClick&&l.onContainerClick.apply(l,arguments)}),"data-p":l.containerDataP},e.ptmi("root")),[c("div",d({class:"p-hidden-accessible"},e.ptm("hiddenInputContainer"),{"data-p-hidden-accessible":!0}),[c("input",d({ref:"focusInput",id:e.inputId,type:"text",readonly:"",disabled:e.disabled,placeholder:e.placeholder,tabindex:e.disabled?-1:e.tabindex,role:"combobox","aria-label":e.ariaLabel,"aria-labelledby":e.ariaLabelledby,"aria-haspopup":"listbox","aria-expanded":s.overlayVisible,"aria-controls":s.overlayVisible?e.$id+"_list":void 0,"aria-activedescendant":s.focused?l.focusedOptionId:void 0,"aria-invalid":e.invalid||void 0,onFocus:t[0]||(t[0]=function(){return l.onFocus&&l.onFocus.apply(l,arguments)}),onBlur:t[1]||(t[1]=function(){return l.onBlur&&l.onBlur.apply(l,arguments)}),onKeydown:t[2]||(t[2]=function(){return l.onKeyDown&&l.onKeyDown.apply(l,arguments)})},e.ptm("hiddenInput")),null,16,Ht)],16),c("div",d({class:e.cx("labelContainer")},e.ptm("labelContainer")),[c("div",d({class:e.cx("label"),"data-p":l.labelDataP},e.ptm("label")),[w(e.$slots,"value",{value:e.d_value,placeholder:e.placeholder},function(){return[e.display==="comma"?(r(),p(G,{key:0},[D(g(l.label||"empty"),1)],64)):e.display==="chip"?(r(),p(G,{key:1},[e.loading&&(!e.options||e.options.length===0)?(r(),p(G,{key:0},[D(g(e.placeholder||"empty"),1)],64)):l.chipSelectedItems?(r(),p("span",Gt,g(l.label),1)):(r(!0),p(G,{key:2},ce(e.d_value,function(h,A){return r(),p("span",d({key:"chip-".concat(l.getLabelByValue(h),"_").concat(A),class:e.cx("chipItem")},{ref_for:!0},e.ptm("chipItem")),[w(e.$slots,"chip",{value:h,removeCallback:function(F){return l.removeOption(F,h)}},function(){return[I(f,{class:T(e.cx("pcChip")),label:l.getLabelByValue(h),removeIcon:e.chipIcon||e.removeTokenIcon,removable:"",unstyled:e.unstyled,onRemove:function(F){return l.removeOption(F,h)},pt:e.ptm("pcChip")},{removeicon:x(function(){return[w(e.$slots,e.$slots.chipicon?"chipicon":"removetokenicon",{class:T(e.cx("chipIcon")),item:h,removeCallback:function(F){return l.removeOption(F,h)}})]}),_:2},1032,["class","label","removeIcon","unstyled","onRemove","pt"])]})],16)}),128)),!e.d_value||e.d_value.length===0?(r(),p(G,{key:3},[D(g(e.placeholder||"empty"),1)],64)):b("",!0)],64)):b("",!0)]})],16,Bt)],16),l.isClearIconVisible?w(e.$slots,"clearicon",{key:0,class:T(e.cx("clearIcon")),clearCallback:l.onClearClick},function(){return[(r(),L(R(e.clearIcon?"i":"TimesIcon"),d({ref:"clearIcon",class:[e.cx("clearIcon"),e.clearIcon],onClick:l.onClearClick},e.ptm("clearIcon"),{"data-pc-section":"clearicon"}),null,16,["class","onClick"]))]}):b("",!0),c("div",d({class:e.cx("dropdown")},e.ptm("dropdown")),[e.loading?w(e.$slots,"loadingicon",{key:0,class:T(e.cx("loadingIcon"))},function(){return[e.loadingIcon?(r(),p("span",d({key:0,class:[e.cx("loadingIcon"),"pi-spin",e.loadingIcon],"aria-hidden":"true"},e.ptm("loadingIcon")),null,16)):(r(),L(v,d({key:1,class:e.cx("loadingIcon"),spin:"","aria-hidden":"true"},e.ptm("loadingIcon")),null,16,["class"]))]}):w(e.$slots,"dropdownicon",{key:1,class:T(e.cx("dropdownIcon"))},function(){return[(r(),L(R(e.dropdownIcon?"span":"ChevronDownIcon"),d({class:[e.cx("dropdownIcon"),e.dropdownIcon],"aria-hidden":"true","data-p":l.dropdownIconDataP},e.ptm("dropdownIcon")),null,16,["class","data-p"]))]})],16),I(C,{appendTo:e.appendTo},{default:x(function(){return[I(Ne,d({name:"p-anchored-overlay",onEnter:l.onOverlayEnter,onAfterEnter:l.onOverlayAfterEnter,onLeave:l.onOverlayLeave,onAfterLeave:l.onOverlayAfterLeave},e.ptm("transition")),{default:x(function(){return[s.overlayVisible?(r(),p("div",d({key:0,ref:l.overlayRef,style:[e.panelStyle,e.overlayStyle],class:[e.cx("overlay"),e.panelClass,e.overlayClass],onClick:t[5]||(t[5]=function(){return l.onOverlayClick&&l.onOverlayClick.apply(l,arguments)}),onKeydown:t[6]||(t[6]=function(){return l.onOverlayKeyDown&&l.onOverlayKeyDown.apply(l,arguments)}),"data-p":l.overlayDataP},e.ptm("overlay")),[c("span",d({ref:"firstHiddenFocusableElementOnOverlay",role:"presentation","aria-hidden":"true",class:"p-hidden-accessible p-hidden-focusable",tabindex:0,onFocus:t[3]||(t[3]=function(){return l.onFirstHiddenFocus&&l.onFirstHiddenFocus.apply(l,arguments)})},e.ptm("hiddenFirstFocusableEl"),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16),w(e.$slots,"header",{value:e.d_value,options:l.visibleOptions}),e.showToggleAll&&e.selectionLimit==null||e.filter?(r(),p("div",d({key:0,class:e.cx("header")},e.ptm("header")),[e.showToggleAll&&e.selectionLimit==null?(r(),L(k,{key:0,modelValue:l.allSelected,binary:!0,disabled:e.disabled,variant:e.variant,"aria-label":l.toggleAllAriaLabel,onChange:l.onToggleAll,unstyled:e.unstyled,pt:l.getHeaderCheckboxPTOptions("pcHeaderCheckbox"),formControl:{novalidate:!0}},{icon:x(function(h){return[e.$slots.headercheckboxicon?(r(),L(R(e.$slots.headercheckboxicon),{key:0,checked:h.checked,class:T(h.class)},null,8,["checked","class"])):h.checked?(r(),L(R(e.checkboxIcon?"span":"CheckIcon"),d({key:1,class:[h.class,me({},e.checkboxIcon,h.checked)]},l.getHeaderCheckboxPTOptions("pcHeaderCheckbox.icon")),null,16,["class"])):b("",!0)]}),_:1},8,["modelValue","disabled","variant","aria-label","onChange","unstyled","pt"])):b("",!0),e.filter?(r(),L(te,{key:1,class:T(e.cx("pcFilterContainer")),unstyled:e.unstyled,pt:e.ptm("pcFilterContainer")},{default:x(function(){return[I(N,{ref:"filterInput",value:s.filterValue,onVnodeMounted:l.onFilterUpdated,onVnodeUpdated:l.onFilterUpdated,class:T(e.cx("pcFilter")),placeholder:e.filterPlaceholder,disabled:e.disabled,variant:e.variant,unstyled:e.unstyled,role:"searchbox",autocomplete:"off","aria-owns":e.$id+"_list","aria-activedescendant":l.focusedOptionId,onKeydown:l.onFilterKeyDown,onBlur:l.onFilterBlur,onInput:l.onFilterChange,pt:e.ptm("pcFilter"),formControl:{novalidate:!0}},null,8,["value","onVnodeMounted","onVnodeUpdated","class","placeholder","disabled","variant","unstyled","aria-owns","aria-activedescendant","onKeydown","onBlur","onInput","pt"]),I(X,{unstyled:e.unstyled,pt:e.ptm("pcFilterIconContainer")},{default:x(function(){return[w(e.$slots,"filtericon",{},function(){return[e.filterIcon?(r(),p("span",d({key:0,class:e.filterIcon},e.ptm("filterIcon")),null,16)):(r(),L(ee,qe(d({key:1},e.ptm("filterIcon"))),null,16))]})]}),_:3},8,["unstyled","pt"])]}),_:3},8,["class","unstyled","pt"])):b("",!0),e.filter?(r(),p("span",d({key:2,role:"status","aria-live":"polite",class:"p-hidden-accessible"},e.ptm("hiddenFilterResult"),{"data-p-hidden-accessible":!0}),g(l.filterResultMessageText),17)):b("",!0)],16)):b("",!0),c("div",d({class:e.cx("listContainer"),style:{"max-height":l.virtualScrollerDisabled?e.scrollHeight:""}},e.ptm("listContainer")),[I(ie,d({ref:l.virtualScrollerRef},e.virtualScrollerOptions,{items:l.visibleOptions,style:{height:e.scrollHeight},tabindex:-1,disabled:l.virtualScrollerDisabled,pt:e.ptm("virtualScroller")}),We({content:x(function(h){var A=h.styleClass,U=h.contentRef,F=h.items,y=h.getItemOptions,$=h.contentStyle,E=h.itemSize;return[c("ul",d({ref:function(O){return l.listRef(O,U)},id:e.$id+"_list",class:[e.cx("list"),A],style:$,role:"listbox","aria-multiselectable":"true","aria-label":l.listAriaLabel},e.ptm("list")),[(r(!0),p(G,null,ce(F,function(m,O){return r(),p(G,{key:l.getOptionRenderKey(m,l.getOptionIndex(O,y))},[l.isOptionGroup(m)?(r(),p("li",d({key:0,id:e.$id+"_"+l.getOptionIndex(O,y),style:{height:E?E+"px":void 0},class:e.cx("optionGroup"),role:"option"},{ref_for:!0},e.ptm("optionGroup")),[w(e.$slots,"optiongroup",{option:m.optionGroup,index:l.getOptionIndex(O,y)},function(){return[D(g(l.getOptionGroupLabel(m.optionGroup)),1)]})],16,Nt)):Je((r(),p("li",d({key:1,id:e.$id+"_"+l.getOptionIndex(O,y),style:{height:E?E+"px":void 0},class:e.cx("option",{option:m,index:O,getItemOptions:y}),role:"option","aria-label":l.getOptionLabel(m),"aria-selected":l.isSelected(m),"aria-disabled":l.isOptionDisabled(m),"aria-setsize":l.ariaSetSize,"aria-posinset":l.getAriaPosInset(l.getOptionIndex(O,y)),onClick:function(K){return l.onOptionSelect(K,m,l.getOptionIndex(O,y),!0)},onMousemove:function(K){return l.onOptionMouseMove(K,l.getOptionIndex(O,y))}},{ref_for:!0},l.getCheckboxPTOptions(m,y,O,"option"),{"data-p-selected":l.isSelected(m),"data-p-focused":s.focusedOptionIndex===l.getOptionIndex(O,y),"data-p-disabled":l.isOptionDisabled(m)}),[I(k,{defaultValue:l.isSelected(m),binary:!0,tabindex:-1,variant:e.variant,unstyled:e.unstyled,pt:l.getCheckboxPTOptions(m,y,O,"pcOptionCheckbox"),formControl:{novalidate:!0}},{icon:x(function(V){return[e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon?(r(),L(R(e.$slots.optioncheckboxicon||e.$slots.itemcheckboxicon),{key:0,checked:V.checked,class:T(V.class)},null,8,["checked","class"])):V.checked?(r(),L(R(e.checkboxIcon?"span":"CheckIcon"),d({key:1,class:[V.class,me({},e.checkboxIcon,V.checked)]},{ref_for:!0},l.getCheckboxPTOptions(m,y,O,"pcOptionCheckbox.icon")),null,16,["class"])):b("",!0)]}),_:2},1032,["defaultValue","variant","unstyled","pt"]),w(e.$slots,"option",{option:m,selected:l.isSelected(m),index:l.getOptionIndex(O,y)},function(){return[c("span",d({ref_for:!0},e.ptm("optionLabel")),g(l.getOptionLabel(m)),17)]})],16,qt)),[[q]])],64)}),128)),s.filterValue&&(!F||F&&F.length===0)?(r(),p("li",d({key:0,class:e.cx("emptyMessage"),role:"option"},e.ptm("emptyMessage")),[w(e.$slots,"emptyfilter",{},function(){return[D(g(l.emptyFilterMessageText),1)]})],16)):!e.options||e.options&&e.options.length===0?(r(),p("li",d({key:1,class:e.cx("emptyMessage"),role:"option"},e.ptm("emptyMessage")),[w(e.$slots,"empty",{},function(){return[D(g(l.emptyMessageText),1)]})],16)):b("",!0)],16,jt)]}),_:2},[e.$slots.loader?{name:"loader",fn:x(function(h){var A=h.options;return[w(e.$slots,"loader",{options:A})]}),key:"0"}:void 0]),1040,["items","style","disabled","pt"])],16),w(e.$slots,"footer",{value:e.d_value,options:l.visibleOptions}),!e.options||e.options&&e.options.length===0?(r(),p("span",d({key:1,role:"status","aria-live":"polite",class:"p-hidden-accessible"},e.ptm("hiddenEmptyMessage"),{"data-p-hidden-accessible":!0}),g(l.emptyMessageText),17)):b("",!0),c("span",d({role:"status","aria-live":"polite",class:"p-hidden-accessible"},e.ptm("hiddenSelectedMessage"),{"data-p-hidden-accessible":!0}),g(l.selectedMessageText),17),c("span",d({ref:"lastHiddenFocusableElementOnOverlay",role:"presentation","aria-hidden":"true",class:"p-hidden-accessible p-hidden-focusable",tabindex:0,onFocus:t[4]||(t[4]=function(){return l.onLastHiddenFocus&&l.onLastHiddenFocus.apply(l,arguments)})},e.ptm("hiddenLastFocusableEl"),{"data-p-hidden-accessible":!0,"data-p-hidden-focusable":!0}),null,16)],16,Ut)):b("",!0)]}),_:3},16,["onEnter","onAfterEnter","onLeave","onAfterLeave"])]}),_:3},8,["appendTo"])],16,$t)}ye.render=Wt;const Jt={class:"page-heading"},Yt={class:"eyebrow"},Qt={class:"panel"},Xt={class:"panel-top"},Zt={class:"panel-title"},_t={class:"count-pill"},ei={class:"toolbar-actions"},ti={class:"filters"},ii={class:"search-field"},ni={key:0,class:"advanced-filters"},li={class:"row-actions"},si=["title","aria-label","onClick"],oi=["title","aria-label","onClick"],ai=["title","aria-label","onClick"],ri=["title","aria-label","onClick"],di={class:"page-footnote"},ui={key:0,class:"field-error",role:"alert"},Ii=Ye({__name:"ModuleListView",props:{module:{}},setup(e){const t=e,i=Qe(t.module),{t:n}=Xe(),s=Ze();function l(S){s.push("/"+t.module+"/"+S.id)}const f=_e(),v=bt(),k=gt(),{rows:N,all:ee,total:X,loading:te,error:ie,query:C,load:q,reset:h,save:A,remove:U,simulateError:F}=mt(t.module),y=P([...i.columns]),$=P(!1),E=P(!1),m=P(!1),O=P({id:"",code:"",name:"",status:"draft"}),V=P({}),K=P(""),ne=P(0),Oe=it(()=>[0,400,401,403,404,409,422,429,500,503].map(S=>({value:S,label:S?String(S):n("normal")})));function ue(S){O.value=S?{...S}:{id:"",code:"",name:"",status:"draft"},V.value={},K.value="",$.value=!0}async function Ie(S){E.value=!0,K.value="";try{await A(S),$.value=!1,v.success("success")}catch(a){K.value=ae(a),V.value=a instanceof nt?a.fields:{}}finally{E.value=!1}}function ke(S,a){k(async()=>{try{await A({...S,status:a}),v.success("success")}catch(u){v.error(ae(u))}})}function Se(S){k(async()=>{try{await U(S.id),v.success("success")}catch(a){v.error(ae(a))}})}function we(){vt(ee.value,y.value,y.value.map(S=>n(S)),t.module)}function le(){C.page=1}return(S,a)=>(r(),p("section",null,[c("div",Jt,[c("div",null,[c("div",Yt,g(o(n)("workspace"))+" / "+g(o(n)("modules."+e.module)),1),c("h1",null,g(o(n)("modules."+e.module)),1),c("p",null,g(o(n)("subtitle")),1)]),o(f).can(e.module,"create")?(r(),L(W,{key:0,label:o(n)("create"),icon:"pi pi-plus",onClick:a[0]||(a[0]=u=>ue())},null,8,["label"])):b("",!0)]),c("div",Qt,[c("div",Xt,[c("div",Zt,[c("h2",null,g(o(n)("modules."+e.module)),1),c("span",_t,g(o(X)),1)]),c("div",ei,[I(W,{label:o(n)("export"),icon:"pi pi-download",severity:"secondary",outlined:"",onClick:we},null,8,["label"]),I(W,{"aria-label":o(n)("refresh"),icon:"pi pi-refresh",severity:"secondary",text:"",onClick:o(q)},null,8,["aria-label","onClick"]),I(W,{"aria-label":o(n)("more"),icon:"pi pi-ellipsis-h",severity:"secondary",text:"",onClick:a[1]||(a[1]=u=>m.value=!m.value)},null,8,["aria-label"])])]),c("div",ti,[c("div",ii,[a[12]||(a[12]=c("i",{class:"pi pi-search"},null,-1)),I(o(ge),{modelValue:o(C).search,"onUpdate:modelValue":[a[2]||(a[2]=u=>o(C).search=u),le],placeholder:o(n)("search"),"aria-label":o(n)("search")},null,8,["modelValue","placeholder","aria-label"])]),I(o(re),{modelValue:o(C).filters.department,"onUpdate:modelValue":a[3]||(a[3]=u=>o(C).filters.department=u),options:o(et),placeholder:o(n)("department"),"show-clear":"",onChange:le},null,8,["modelValue","options","placeholder"]),I(o(re),{modelValue:o(C).filters.status,"onUpdate:modelValue":a[4]||(a[4]=u=>o(C).filters.status=u),options:["active","pending","expired","draft","approved","rejected","terminated"].map(u=>({value:u,label:o(n)(u)})),"option-label":"label","option-value":"value",placeholder:o(n)("status"),"show-clear":"",onChange:le},null,8,["modelValue","options","placeholder"]),I(W,{"aria-label":o(n)("reset"),icon:"pi pi-filter-slash",text:"",severity:"secondary",onClick:o(h)},null,8,["aria-label","onClick"])]),m.value?(r(),p("div",ni,[c("label",null,[D(g(o(n)("columns")),1),I(o(ye),{modelValue:y.value,"onUpdate:modelValue":a[5]||(a[5]=u=>y.value=u),options:o(i).columns.map(u=>({value:u,label:o(n)(u)})),"option-label":"label","option-value":"value",display:"chip"},null,8,["modelValue","options"])]),c("label",null,[D(g(o(n)("simulate")),1),I(o(re),{modelValue:ne.value,"onUpdate:modelValue":a[6]||(a[6]=u=>ne.value=u),options:Oe.value,"option-label":"label","option-value":"value",onChange:a[7]||(a[7]=u=>{o(F)(ne.value),o(q)()})},null,8,["modelValue","options"])])])):b("",!0),I(ht,{rows:o(N),columns:y.value,total:o(X),page:o(C).page,"page-size":o(C).pageSize,loading:o(te),error:o(ie),onPage:a[8]||(a[8]=u=>{o(C).page=u.page+1,o(C).pageSize=u.rows}),onSort:a[9]||(a[9]=u=>{o(C).sortField=u.sortField||"code",o(C).sortOrder=u.sortOrder||1}),onView:l,onReset:o(h),onRetry:o(q)},{actions:x(({row:u})=>[c("div",li,[c("button",{class:"icon-button",title:o(n)("view"),"aria-label":o(n)("view"),onClick:se=>l(u)},[...a[13]||(a[13]=[c("i",{class:"pi pi-eye"},null,-1)])],8,si),o(f).can(e.module,"edit")?(r(),p("button",{key:0,class:"icon-button",title:o(n)("edit"),"aria-label":o(n)("edit"),onClick:se=>ue(u)},[...a[14]||(a[14]=[c("i",{class:"pi pi-pencil"},null,-1)])],8,oi)):b("",!0),u.status==="pending"&&o(f).can(e.module,"approve")?(r(),p("button",{key:1,class:"icon-button",title:o(n)("approve"),"aria-label":o(n)("approve"),onClick:se=>ke(u,"approved")},[...a[15]||(a[15]=[c("i",{class:"pi pi-check"},null,-1)])],8,ai)):b("",!0),o(f).can(e.module,"delete")?(r(),p("button",{key:2,class:"icon-button danger-text",title:o(n)("delete"),"aria-label":o(n)("delete"),onClick:se=>Se(u)},[...a[16]||(a[16]=[c("i",{class:"pi pi-trash"},null,-1)])],8,ri)):b("",!0)])]),_:1},8,["rows","columns","total","page","page-size","loading","error","onReset","onRetry"])]),c("p",di,[a[17]||(a[17]=c("i",{class:"pi pi-shield"},null,-1)),D(" "+g(o(n)("demo")),1)]),I(o(tt),{visible:$.value,"onUpdate:visible":a[11]||(a[11]=u=>$.value=u),modal:"",header:o(n)(O.value.id?"edit":"create"),style:{width:"740px"},breakpoints:{"800px":"95vw"}},{default:x(()=>[K.value?(r(),p("p",ui,g(o(n)(K.value)),1)):b("",!0),I(ft,{record:O.value,fields:o(i).fields,busy:E.value,"server-errors":V.value,onSave:Ie,onCancel:a[10]||(a[10]=u=>$.value=!1)},null,8,["record","fields","busy","server-errors"])]),_:1},8,["visible","header"])]))}});export{Ii as _};
