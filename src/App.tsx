import {MotionCard} from "./MotionArt";
import type {CanvasLayer} from "./CanvasEditableLayers";
import {SquareLayers} from "./SquareLayers";
import {SquareControls} from "./SquareControls";
import {SquareCover,squareElements,squareTransform} from "./SquareCover";
import {translateTitle} from "./translateTitle";
import {lazy,Suspense} from "react";
const MarkdownStudio=lazy(()=>import("./MarkdownStudio").then(m=>({default:m.MarkdownStudio})));
import {coverFill} from "./SurfaceArt";
import {RASTER_ART} from "./RasterArt";
import { GRADIENT_PRESETS } from "./gradients";
import { SurfacePattern } from "./SurfaceArt";
import { COMPOSITIONS, WATERMARKS, FONT_SETS, THEME_GROUPS } from "./catalog";
import { WeChatPreview } from "./WeChatPreview";
import { LayerPanel } from "./LayerPanel";
import { classicLayerIds } from "./catalog";
import { CLASSIC_BOOKS } from "./ClassicScene";
import { AidouBrandBadge } from "./BrandBadge";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BACKGROUNDS,
  FAMILIES,
  INITIAL,
  LAYOUTS,
  MOTIFS,
  PALETTES,
  PRESETS,
  type Design,
  type Family,
} from "./catalog";
import { MotifArt } from "./Artwork";
import { CoverCanvas } from "./CoverCanvas";

const STORAGE = "wechat-cover-studio:v2";
function readDraft(): Design {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE) || "null");
    const v = data?.version === 2 ? data.design : null;
    if (!v || typeof v !== "object") return INITIAL;
    const d = { ...INITIAL,textSizes:{...INITIAL.textSizes},layerTransforms:{...INITIAL.layerTransforms} };
    if(typeof v.autoEyebrow==="boolean")d.autoEyebrow=v.autoEyebrow;
    if(Number.isFinite(v.titleLineHeight))d.titleLineHeight=Math.max(1,Math.min(1.8,v.titleLineHeight));
    if(Number.isFinite(v.textGap))d.textGap=Math.max(0,Math.min(48,v.textGap));
    if(v.textSizes&&typeof v.textSizes==="object")d.textSizes=Object.fromEntries(Object.entries(v.textSizes).filter(([k,n])=>["subtitle","eyebrow","author","issue","brand","quote","footerText"].includes(k)&&typeof n==="number"&&n>=6&&n<=96)) as Record<string,number>;

    if(typeof v.showBackground === "boolean") d.showBackground=v.showBackground;
    if (typeof v.watermarkVisible === "boolean")
      d.watermarkVisible = v.watermarkVisible;
    if (
      COMPOSITIONS.some((c) => c.id === v.composition) ||
      v.composition === "legacy"
    )
      d.composition = v.composition;
    if (["theme", "solid", "linear", "radial", "mesh", "split"].includes(v.fillMode))
      d.fillMode = v.fillMode;
    for(const key of ["splitLeftGradient","splitRightGradient"] as const) if(typeof v[key]==="boolean") d[key]=v[key];
    for (const k of ["fillColor", "gradientColor", "watermarkColor", "splitLeftEnd", "splitRightEnd"] as const)
      if (typeof v[k] === "string" && /^#[0-9a-f]{6}$/i.test(v[k])) d[k] = v[k];
    if (WATERMARKS.some((w) => w.id === v.watermark)) d.watermark = v.watermark;
    for (const [k, min, max] of [
      ["gradientAngle", 0, 360],
      ["watermarkOpacity", 0, 70],
      ["watermarkScale", 50, 200],
    ] as const)
      if (Number.isFinite(v[k])) d[k] = Math.max(min, Math.min(max, v[k]));

    for (const key of [
      "title",
      "subtitle",
      "eyebrow",
      "author",
      "brand",
      "issue",
      "quote",
      "footerText",
      "articleTitle",
    ] as const)
      if (typeof v[key] === "string")
        d[key] = v[key].slice(0, key === "title" ? 80 : 160);
    if (FAMILIES.some((f) => f.id === v.family)) d.family = v.family;
    if (LAYOUTS.some((x) => x.id === v.layout)) d.layout = v.layout;
    if (PALETTES.some((x) => x.id === v.palette)) d.palette = v.palette;
    if (BACKGROUNDS.some((x) => x.id === v.background))
      d.background = v.background;
    if (Array.isArray(v.elements))
      d.elements = v.elements
        .filter(
          (id: unknown) =>
            typeof id === "string" && MOTIFS.some((m) => m.id === id),
        )
        .slice(0, 24);
    for (const [key, min, max] of [
      ["titleSize", 18, 96],
      ["tracking", -2, 12],
      ["artOpacity", 10, 100],
      ["artScale", 60, 140],
    ] as const)
      if (Number.isFinite(v[key]))
        d[key] = Math.max(min, Math.min(max, v[key]));
    for (const key of ["showBrand", "showGuides"] as const)
      if (typeof v[key] === "boolean") d[key] = v[key];
    if (FONT_SETS.some((f) => f.id === v.font)) d.font = v.font;
    if (["top-left", "top-right", "bottom-left"].includes(v.brandPosition))
      d.brandPosition = v.brandPosition;
    if (
      [
        "acid-splash","comic-burst","mega-type","chrome-flare","retro-ribbon","gold-dark",
        "ivory-crimson",
        "frosted-glass",
        "ruby-seal",
        "jade-ink",
        "cyber-neon",
        "platinum",
        "sunset",
        "sticker",
        "chrome-cut",
        "orbital-mark",
        "editorial-block",
        "holo-ticket",
        "soft-capsule",
        "monogram",
        "glass-ice",
        "glass-smoke",
        "glass-clear",
      ].includes(v.brandTheme)
    )
      d.brandTheme = v.brandTheme;
    if (["line", "painted", "luminous"].includes(v.visualMode))
      d.visualMode = v.visualMode;
    if (
      ["royal-sealed-tome", "open-starlight-book", "stacked-classics"].includes(
        v.bookStyle,
      )
    )
      d.bookStyle = v.bookStyle;
    if (typeof v.ornament === "boolean") d.ornament = v.ornament;
    if (CLASSIC_BOOKS.some((b) => b.id === v.classicBook))
      d.classicBook = v.classicBook;
    if (v.classicElements && typeof v.classicElements === "object")
      d.classicElements = Object.fromEntries(
        Object.entries(v.classicElements).filter(
          ([k, id]) =>
            ["center", "side", "sky", "bottom"].includes(k) &&
            typeof id === "string" &&
            (id === "none" || MOTIFS.some((m) => m.id === "original:" + id)),
        ),
      );
    if (Number.isFinite(v.subtitleSize))
      d.subtitleSize = Math.max(12, Math.min(28, v.subtitleSize));
    if (v.layerVersion === 1) {
      d.layerVersion = 1;
      d.hiddenElements = Array.isArray(v.hiddenElements)
        ? v.hiddenElements.filter(
            (id: unknown) => typeof id === "string" && d.elements.includes(id),
          )
        : [];
      for (const key of [
        "showThemeArtwork",
        "showBook",
        "showTemplateArt",
      ] as const)
        if (typeof v[key] === "boolean") d[key] = v[key];
    } else {
      if (d.family === "classic") {
        const defaults = classicLayerIds(d.classicBook);
        const categories = ["center", "side", "sky", "bottom"] as const;
        d.elements = [
          ...new Set([
            ...defaults.filter((_, i) => !d.classicElements[categories[i]]),
            ...Object.values(d.classicElements)
              .filter((id) => id !== "none")
              .map((id) => "original:" + id),
            ...d.elements,
          ]),
        ];
      } else if (d.visualMode !== "line")
        d.elements = [...new Set(["scene:" + d.family, ...d.elements])];
    }
    if(v.wechatCoverMode==="dual"||v.wechatCoverMode==="single")d.wechatCoverMode=v.wechatCoverMode;
    if(typeof v.squareSubtitle==="string")d.squareSubtitle=v.squareSubtitle.slice(0,160);
    for(const key of ["squareTitleSize","squareSubtitleSize"] as const)if(Number.isFinite(v[key]))d[key]=Math.max(key==="squareTitleSize"?24:16,Math.min(key==="squareTitleSize"?120:60,v[key]));
    if(v.squareTransforms&&typeof v.squareTransforms==="object")d.squareTransforms=Object.fromEntries(Object.entries(v.squareTransforms).filter(([,t])=>t&&typeof t==="object"&&["x","y","scale"].every(k=>Number.isFinite((t as Record<string,number>)[k]))).map(([id,t])=>{const n=t as {x:number;y:number;scale:number;opacity?:number};return [id,{x:Math.max(-800,Math.min(800,n.x)),y:Math.max(-800,Math.min(800,n.y)),scale:Math.max(10,Math.min(300,n.scale)),opacity:Number.isFinite(n.opacity)?Math.max(0,Math.min(100,n.opacity!)):100}]}));
    if(typeof v.squareTag==="string")d.squareTag=v.squareTag.slice(0,16);
    if(Array.isArray(v.squareHiddenLayers))d.squareHiddenLayers=v.squareHiddenLayers.filter((id:unknown)=>typeof id==="string");
    if(v.squareElementRoles&&typeof v.squareElementRoles==="object")d.squareElementRoles=Object.fromEntries(Object.entries(v.squareElementRoles).filter(([,role])=>["accent","watermark","background"].includes(String(role)))) as Design["squareElementRoles"];
    if(typeof v.squareLayout==="string")d.squareLayout=v.squareLayout;
    if(Array.isArray(v.squareElements))d.squareElements=[...new Set(v.squareElements.filter((id:unknown)=>typeof id==="string"&&MOTIFS.some(m=>m.id===id)))] as string[];
    if(typeof v.squareElement==="string")d.squareElement=v.squareElement;
    if(typeof v.squareTitle==="string")d.squareTitle=v.squareTitle.slice(0,160);
    if(["wechat","portrait","square"].includes(v.format))d.format=v.format==="square"?"portrait":v.format;
    if(Number.isFinite(v.splitBlend))d.splitBlend=Math.max(0,Math.min(100,v.splitBlend));
    if (v.layerTransforms && typeof v.layerTransforms === "object")
      d.layerTransforms = Object.fromEntries(
        Object.entries(v.layerTransforms)
          .filter(
            ([id, t]) =>
              (d.elements.includes(id)||id.startsWith("text:")) &&
              t &&
              typeof t === "object" &&
              ["x", "y", "scale"].every((k) =>
                Number.isFinite((t as Record<string, unknown>)[k]),
              ),
          )
          .map(([id, t]) => {
            const v = t as { x: number; y: number; scale: number; opacity?: number };
            return [
              id,
              {
                x: Math.max(-2000, Math.min(2000, v.x)),
                y: Math.max(-2000, Math.min(2000, v.y)),
                scale: Math.max(10, Math.min(300, v.scale)),
                opacity: Number.isFinite(v.opacity) ? Math.max(0, Math.min(100, v.opacity!)) : 100,
              },
            ];
          }),
      );
    for(const key of ['horizontalComposition','portraitComposition'] as const)if(v[key]==='legacy'||COMPOSITIONS.some(c=>c.id===v[key]))d[key]=v[key];
    if(d.format!=='wechat'&&!d.composition.startsWith('p-')){d.horizontalComposition=d.composition;d.composition=d.portraitComposition||'p-editorial';}
    if(v.formatSettings&&typeof v.formatSettings==='object'){
      d.formatSettings={};for(const mode of ['wechat','portrait'] as const){const saved=v.formatSettings[mode];if(!saved||typeof saved!=='object')continue;
        d.formatSettings[mode]={...formatSnapshot(d),titleLineHeight:Number.isFinite(saved.titleLineHeight)?Math.max(1,Math.min(1.8,saved.titleLineHeight)):undefined,textGap:Number.isFinite(saved.textGap)?Math.max(0,Math.min(48,saved.textGap)):undefined,titleSize:Number.isFinite(saved.titleSize)?Math.max(18,Math.min(96,saved.titleSize)):d.titleSize,textSizes:Object.fromEntries(Object.entries(saved.textSizes||{}).filter(([,n])=>typeof n==='number'&&n>=6&&n<=96)) as Record<string,number>,font:FONT_SETS.some(f=>f.id===saved.font)?saved.font:d.font,artScale:Number.isFinite(saved.artScale)?Math.max(40,Math.min(160,saved.artScale)):d.artScale,layerTransforms:Object.fromEntries(Object.entries(saved.layerTransforms||{}).filter(([,t])=>t&&typeof t==='object'&&['x','y','scale'].every(k=>Number.isFinite((t as Record<string,number>)[k])))) as Design['layerTransforms']};
      }
    }else if(d.format!=='wechat'){const old=formatSnapshot(d);const next={...portraitDefaults(d),layerTransforms:old.layerTransforms};Object.assign(d,next);d.formatSettings={wechat:old,portrait:next};}
    if(v.translationInteractionVersion!==2)d.autoEyebrow=true;d.translationInteractionVersion=2;
    if(v.englishTypeVersion!==2){if(d.format!=='wechat'&&(d.textSizes.eyebrow||0)<=14)d.textSizes.eyebrow=18;const portrait=d.formatSettings?.portrait;if(portrait&&(portrait.textSizes.eyebrow||0)<=14)portrait.textSizes.eyebrow=18;}d.englishTypeVersion=2;
    return d;
  } catch {
    return INITIAL;
  }
}
function formatSnapshot(d:Design){return {titleLineHeight:d.titleLineHeight,textGap:d.textGap,titleSize:d.titleSize,textSizes:{...d.textSizes},font:d.font,artScale:d.artScale,layerTransforms:{...d.layerTransforms}};}
function portraitDefaults(d:Design){return {...formatSnapshot(d),titleSize:Math.min(96,Math.round(d.titleSize*1.3)),textSizes:{...d.textSizes,subtitle:Math.max(20,d.textSizes.subtitle||0),eyebrow:Math.max(18,d.textSizes.eyebrow||0),author:Math.max(17,d.textSizes.author||0),issue:Math.max(14,d.textSizes.issue||0),brand:Math.max(20,d.textSizes.brand||0),footerText:Math.max(14,d.textSizes.footerText||0),quote:Math.max(23,d.textSizes.quote||0)},layerTransforms:{}};}
const TABS = [
  { id: "copy", name: "文案", icon: "T", hint: "写下你的故事" },
  {
    id: "layout",
    name: "排版",
    icon: "▦",
    hint: "实时预览，独立排版",
  },
  { id: "theme", name: "主题", icon: "◐", hint: "主题与元素效果" },
  { id: "surface", name: "背景", icon: "◒", hint: "底色、渐变与图案" },
  {
    id: "elements",
    name: "元素",
    icon: "✳",
    hint: `${MOTIFS.length} 个视觉意象`,
  },
] as const;
type Tab = (typeof TABS)[number]["id"];
const categories = [
  { id: "center", name: "主视觉" },
  { id: "side", name: "两侧" },
  { id: "sky", name: "天空" },
  { id: "bottom", name: "前景" },
] as const;
function LayoutPreview({ design }: { design: Design }) {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(170);
  useEffect(() => {
    const e = host.current;
    if (!e) return;
    const ro = new ResizeObserver(() => setWidth(e.clientWidth));
    ro.observe(e);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={host}
      className="live-layout-thumb"
      style={{ height: width * (design.format==="portrait"?4/3:design.format==="square"?4/3:.426) }}
    >
      <div
        style={{
          transform: `scale(${width / 1000})`,
          transformOrigin: "top left",
          width: 1000,
          height: design.format==="portrait"?4000/3:design.format==="square"?4000/3:426,
        }}
      >
        <CoverCanvas design={design} preview />
      </div>
    </div>
  );
}
function App() {
  const [history, setHistory] = useState<{
    past: Design[];
    present: Design;
    future: Design[];
  }>(() => ({ past: [], present: readDraft(), future: [] }));
  const d = history.present;
  const [tab, setTab] = useState<Tab>("copy");
  const [patternGroup, setPatternGroup] = useState(
    d.watermark.startsWith("scene-")
      ? "整幅背景"
      : d.watermark.startsWith("mix-")
        ? "组合背景"
        : "平铺纹样",
  );
  const [assetRequest, setAssetRequest] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const [layoutGroup, setLayoutGroup] = useState("全部");
  const [showAllPalettes, setShowAllPalettes] = useState(false);
  const [familyFilter, setFamilyFilter] = useState<Family | "all">("all");
  const [category, setCategory] =
    useState<(typeof categories)[number]["id"] | "all">("all");
  const [themeFilter, setThemeFilter] =
    useState<(typeof THEME_GROUPS)[number]["id"]>("featured");
  const [themeSearch, setThemeSearch] = useState("");
  const [assetGroup, setAssetGroup] = useState("all");
  const [showLayers, setShowLayers] = useState(true);
  const [query, setQuery] = useState("");
  const [hasOverflow, setHasOverflow] = useState(false);
  const [squareOverflow,setSquareOverflow]=useState(false);
  const [saving, setSaving] = useState("已自动保存");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [mobilePanel, setMobilePanel] = useState(false);
  const [scale, setScale] = useState(0.7);
  const dualCover=d.format==="wechat"&&d.wechatCoverMode==="dual";
  const canvasWidth=dualCover?1466:1000;
  const [dualView,setDualView]=useState<"both"|"horizontal"|"square">("both");
  const [squareSelected,setSquareSelected]=useState("text:title");
  const [squareTarget,setSquareTarget]=useState(false);
  const squareEditing=dualCover&&squareTarget;
  const viewWidth=dualCover?(dualView==="square"?426:dualView==="horizontal"?1000:1466):1000;
  const canvasHeight=d.format==="portrait"?4000/3:d.format==="square"?4000/3:426;
  const [bodyMode,setBodyMode]=useState(false);
  const [crop, setCrop] = useState(false);
  const [moveElements,setMoveElements]=useState(true);
  const [moveCopyGroup,setMoveCopyGroup]=useState(true);
  const [extraLayers,setExtraLayers]=useState<CanvasLayer[]>([]);
  const [squareExtraLayers,setSquareExtraLayers]=useState<CanvasLayer[]>([]);
  const receiveLayers=useCallback((layers:CanvasLayer[])=>{setExtraLayers(old=>JSON.stringify(old)===JSON.stringify(layers)?old:layers);setSelectedElement(id=>id.startsWith('text:')&&!['title','subtitle','eyebrow','author','issue','quote','footerText','brand'].some(key=>id==='text:'+key)&&!layers.some(layer=>layer.id===id)?'':id);},[]);
  const receiveSquareLayers=useCallback((layers:CanvasLayer[])=>{setSquareExtraLayers(old=>JSON.stringify(old)===JSON.stringify(layers)?old:layers);setSquareSelected(id=>id.startsWith('text:')&&!['title','subtitle','brand','squareTag'].some(key=>id==='text:'+key)&&!layers.some(layer=>layer.id===id)?'text:title':id);},[]);
  const [selectedElement,setSelectedElement]=useState("");
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const exporting = useRef(false);
  const openElements = () => {
    setTab("elements");
    setMobilePanel(true);
    setQuery("");
    setAssetGroup("all");
    setCategory("all");
    setAssetRequest((v) => v + 1);
  };
  useEffect(() => {
    if (!assetRequest) return;
    const frame = requestAnimationFrame(() => {
      panelRef.current?.scrollTo({ top: 0, behavior: "auto" });
      panelRef.current
        ?.querySelector<HTMLInputElement>('[aria-label="搜索元素"]')
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [assetRequest]);

  const update = useCallback(
    (patch: Partial<Design>) =>
      setHistory((h) => ({
        past: [...h.past, h.present].slice(-60),
        present: { ...h.present, ...patch },
        future: [],
      })),
    [],
  );
  const undo = useCallback(
    () =>
      setHistory((h) =>
        h.past.length
          ? {
              past: h.past.slice(0, -1),
              present: h.past[h.past.length - 1],
              future: [h.present, ...h.future],
            }
          : h,
      ),
    [],
  );
  const redo = useCallback(
    () =>
      setHistory((h) =>
        h.future.length
          ? {
              past: [...h.past, h.present],
              present: h.future[0],
              future: h.future.slice(1),
            }
          : h,
      ),
    [],
  );
  useEffect(() => {
    setSaving("保存中…");
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE,
          JSON.stringify({ version: 2, design: d }),
        );
        setSaving("已自动保存");
      } catch {
        setSaving("浏览器存储不可用");
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [d]);
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const ro = new ResizeObserver(() =>
      setScale(Math.min(dualCover&&dualView==="square"?1.5:1, (node.clientWidth - 48) / viewWidth,780/canvasHeight)),
    );
    ro.observe(node);
    return () => ro.disconnect();
  }, [canvasHeight,viewWidth,dualCover,dualView]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "z" &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
      ) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo]);
  const [colorTarget,setColorTarget]=useState<"base"|"gradient">("base");
  const [gradientGroup,setGradientGroup]=useState("深色");
  const [translationStatus,setTranslationStatus]=useState("");
  const [translationRequest,setTranslationRequest]=useState(0);
  useEffect(()=>{if(!d.autoEyebrow){setTranslationStatus('手动编辑模式，可点击重新翻译恢复');return;}if(!d.title.trim()){setTranslationStatus('输入主标题后自动翻译');return;}const controller=new AbortController();const timer=setTimeout(async()=>{setTranslationStatus('正在翻译…');try{const result=await translateTitle(d.title,controller.signal);if(!controller.signal.aborted){update({eyebrow:result});setTranslationStatus('已自动生成英文');}}catch{if(!controller.signal.aborted)setTranslationStatus('服务超时或额度不足，原眉题已保留，可点重新翻译重试');}},600);return()=>{clearTimeout(timer);controller.abort();};},[d.title,d.autoEyebrow,translationRequest,update]);

  const palette = PALETTES.find((p) => p.id === d.palette) || PALETTES[0];
  const activeLayout = LAYOUTS.find((l) => l.id === d.layout) || LAYOUTS[0];
  const applyFamily = (family: Family) => {
    const { layout: _layout, ...style } = PRESETS[family];
    // Theme artwork follows the shared theme; independently added square elements stay intact.
    const nextScene = "scene:" + family;
    const squareElements = [...new Set([nextScene, ...(d.squareElements ?? []).filter(id => !id.startsWith("scene:") && !id.startsWith("emojiscene:"))])];
    const squareHiddenLayers = (d.squareHiddenLayers ?? []).filter(id => id !== "artwork" && !id.startsWith("scene:") && !id.startsWith("emojiscene:"));
    update({ ...style, family, squareElements, squareHiddenLayers, background: BACKGROUNDS.find(b=>b.family===family)!.id, showBackground:true, fillMode: "theme", fillColor: "", gradientColor: PALETTES.find(p=>p.family===family)!.accent, splitLeftEnd:PALETTES.find(p=>p.family===family)!.accent, splitRightEnd:PALETTES.find(p=>p.family===family)!.bg });
  };
  const toggleMotif = (id: string) => {
    const active = d.elements.includes(id);
    const category = MOTIFS.find((m) => m.id === id)?.category;
    const count = d.elements.filter(
      (x) => MOTIFS.find((m) => m.id === x)?.category === category,
    ).length;
    const layerTransforms = { ...d.layerTransforms };
    if (active) delete layerTransforms[id];
    else
      layerTransforms[id] = {
        x: -Math.min(3, count) * 85,
        y: Math.min(3, count) * 24,
        scale: count ? 80 : 100,
      };
    update({
      elements: active
        ? d.elements.filter((x) => x !== id)
        : [...d.elements, id],
      hiddenElements: d.hiddenElements.filter((x) => x !== id),
      showThemeArtwork: true,
      layerTransforms,
    });
  };
  async function download() {
    if (!canvasRef.current || exporting.current) return;
    exporting.current = true;
    setBusy(true);
    setMessage("");
    try {
      const { domToPng } = await import("modern-screenshot");
      await document.fonts.ready;
      const url = await domToPng(canvasRef.current, {
        width: canvasWidth,
        height: canvasHeight,
        scale: d.format==="wechat"?2:1.08,
        backgroundColor: palette.bg,
        style: { transform: "none", margin: "0" },
        filter: (node) =>
          !(
            node instanceof HTMLElement && node.dataset.exportIgnore === "true"
          ),
      });
      const a = document.createElement("a");
      a.download = `${d.title.replace(/[\\/:*?"<>|\n]/g, "_").slice(0, 60) || "我的封面"}_${d.format==="wechat"?(dualCover?"2932x852_横方双封面":"2000x852"):d.format==="portrait"?"1080x1440":"1080x1440"}.png`;
      a.href = url;
      a.click();
      setMessage("图片已导出");
    } catch {
      setMessage("导出失败，请稍后重试。也可刷新页面恢复已保存的草稿。");
    } finally {
      setBusy(false);
      exporting.current = false;
    }
  }
  const assetGroups=[['all','全部'],['raster','透明插画 / 写实'],['books','书籍与阅读'],['ancient','古风与人物'],['space','太空与科幻'],['movie','电影'],['mystery','推理与谜境'],['invest','投资与财富'],['power','官场与权力'],['adventure','冒险与远航'],['storybook','故事插画'],['zodiac','十二生肖'],['brain','大脑与 AI 科技'],['ascent','上升与突破'],['water','海洋与水纹'],['landscape','山水与自然'],['3d','立体与抽象'],['emoji','Emoji 场景'],['classic','原版经典'],['other','装饰与其他']];
  const assetCategory=(m:(typeof MOTIFS)[number])=>{
    if(m.id.startsWith('raster:'))return 'raster';
    if(m.id.startsWith('original:'))return 'classic';
    if(m.id.startsWith('emoji:')||m.id.startsWith('emojiscene:'))return 'emoji';
    if(m.family.startsWith('zodiac'))return 'zodiac';
    if(/电影|开机|胶卷|放映/.test(m.name)||m.family.startsWith('cine'))return 'movie';
    if(m.family.startsWith('enigma')||/悬疑|谜|线索|迷雾/.test(m.name))return 'mystery';
    if(m.family.startsWith('motion'))return '3d';
    if(m.family.startsWith('edition'))return '3d';
    if(m.family.startsWith('storybook'))return 'storybook';
    if(m.family.startsWith('adventure'))return 'adventure';
    if(m.family.startsWith('power')||m.id.startsWith('power:'))return 'power';
    if(m.family.startsWith('invest')||['newcoinflow','newbalance','newingot','newvault'].includes(m.family)||/金币|股票|杠杆|金融/.test(m.name))return 'invest';
    if(m.id.startsWith('aitech:')||m.family.startsWith('ai')||m.id.startsWith('brain:')||/脑|神经|意识/.test(m.name))return 'brain';
    if(m.id.startsWith('ascent:'))return 'ascent';
    if(m.id.startsWith('ancient:')||/宫阙|楼阁|水墨|古卷|书院/.test(m.name))return 'ancient';
    if(m.id.startsWith('epicspace:')||/星|宇宙|太空|飞碟|轨道|机器人|飞船|时空/.test(m.name))return 'space';
    if(/书|图书馆|藏书|纸页|阅读/.test(m.name))return 'books';
    if(/水|海|浪|湖|涟漪|倒影/.test(m.name))return 'water';
    if(/山|墨|松|雪|岚|竹|花|叶/.test(m.name))return 'landscape';
    if(m.id.startsWith('expressive:')||m.id.startsWith('virtual:')||m.id.startsWith('sculpt:')||/玻璃|软胶|全息|曲面|金属|几何/.test(m.name))return '3d';
    return 'other';
  };
  const matchesAsset=(m:(typeof MOTIFS)[number])=>assetGroup==='all'||assetCategory(m)===assetGroup;
  const shownMotifs = MOTIFS.filter(
    (m) =>
      (category === "all" || m.category === category) &&
      matchesAsset(m) &&
      (!query ||
        `${m.name} ${m.tag || ""} ${FAMILIES.find((f) => f.id === m.family)?.name}`.includes(
          query,
        )),
  );
  const field = (
    key:
      | "title"
      | "subtitle"
      | "eyebrow"
      | "author"
      | "brand"
      | "issue"
      | "quote"
      | "footerText",
    label: string,
    multiline = false,
  ) => (
    <label className="field" key={key}>
      <span>
        {label}
        <span className="field-actions">
        {key==="title"&&dualCover&&<button type="button" className="field-action" title="将横图标题同步到方图" onClick={e=>{e.preventDefault();update({squareTitle:d.title});}}>同步</button>}
        {key==="eyebrow"&&<button type="button" className="field-action" title="重新翻译主标题" onClick={e=>{e.preventDefault();update({autoEyebrow:true});setTranslationRequest(n=>n+1);}}>翻译</button>}
        <input type="number" aria-label={label+"字号"} min={key==="title"?18:6} max="96" value={key==="title"?d.titleSize:d.textSizes[key]??({subtitle:13,eyebrow:9,author:10,brand:14,issue:10,quote:16,footerText:8}[key])} onChange={e=>{const n=Math.max(key==="title"?18:6,Math.min(96,Number(e.target.value)));update(key==="title"?{titleSize:n}:{textSizes:{...d.textSizes,[key]:n}});}}/>
        </span>
        <small>
          {d[key].length}/{key === "title" ? 80 : 160}
        </small>
      </span>
      {multiline ? (
        <textarea
          rows={key === "title" ? 3 : 2}
          maxLength={key === "title" ? 80 : 160}
          value={d[key]}
          onChange={(e) => update({ [key]: e.target.value })}
        />
      ) : (
        <input
          maxLength={160}
          value={d[key]}
          onChange={(e) => update({ [key]: e.target.value })}
        />
      )}
    </label>
  );
  const range = (
    key:
      | "titleSize"
      | "tracking"
      | "artOpacity"
      | "artScale"
      | "subtitleSize"
      | "watermarkOpacity"
      | "watermarkScale",
    label: string,
    min: number,
    max: number,
    unit: string,
  ) => (
    <label className="range-field">
      <span>
        {label}
        <b>
          {d[key]}
          {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={d[key]}
        onChange={(e) => update({ [key]: Number(e.target.value) })}
      />
    </label>
  );
  const toolbarSelected=squareEditing?squareSelected:selectedElement;
  const setToolbarSelected=squareEditing?setSquareSelected:setSelectedElement;
  const toolbarElements=squareEditing?squareElements(d):d.elements;
  const toolbarHidden=squareEditing?(d.squareHiddenLayers??[]):d.hiddenElements;
  const toolbarLayers=squareEditing?squareExtraLayers:extraLayers;
  const toolbarTransforms=squareEditing?{...d.squareTransforms,...Object.fromEntries(toolbarElements.map(id=>[id,squareTransform(d,id)]))}:d.layerTransforms;
  const hiddenOpacity=useRef<Record<string,number>>({});
  const toolbarIsHidden=toolbarSelected.startsWith('text:')?toolbarTransforms[toolbarSelected]?.opacity===0:toolbarHidden.includes(toolbarSelected)||(squareEditing?(d.squareHiddenLayers??[]).includes('artwork'):!d.showThemeArtwork);
  const toggleToolbarVisibility=()=>{
    if(toolbarSelected.startsWith('text:')){const t=toolbarTransforms[toolbarSelected]||{x:0,y:0,scale:100};const key=(squareEditing?'square:':'cover:')+toolbarSelected;if(!toolbarIsHidden)hiddenOpacity.current[key]=t.opacity??100;updateToolbar({layerTransforms:{...toolbarTransforms,[toolbarSelected]:{...t,opacity:toolbarIsHidden?(hiddenOpacity.current[key]??100):0}}});return;}
    if(squareEditing)update({squareHiddenLayers:toolbarIsHidden?toolbarHidden.filter(id=>id!==toolbarSelected&&id!=='artwork'):[...toolbarHidden,toolbarSelected]});
    else update({hiddenElements:toolbarIsHidden?toolbarHidden.filter(id=>id!==toolbarSelected):[...toolbarHidden,toolbarSelected],showThemeArtwork:true});
  };
  const updateToolbar=(patch:{layerTransforms:Design['layerTransforms']})=>update(squareEditing?{squareTransforms:patch.layerTransforms}:patch);
  return (
    <div className="studio">
      <header className="app-header">
        <a className="wordmark" href="#">
          <div className="header-brand">
            <AidouBrandBadge position="top-left" theme="gold-dark" />
          </div>
          <span className="header-product">
            封面创作室<small>THE BOOK COVER STUDIO</small>
          </span>
        </a>
        <div className="header-middle">为每一本好书，设计值得停留的一眼。</div>
        <div className="header-actions">
          <span className="save-status">
            <i />
            {saving}
          </span>
          <button className="export-button" onClick={()=>bodyMode?window.dispatchEvent(new Event("export-markdown-page")):download()} disabled={busy}>
            {busy ? "正在导出…" : bodyMode?"↗ 导出正文当前页":"↗ 导出封面"}
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside className={`editor ${squareEditing&&!bodyMode?"square-editing":""} ${mobilePanel ? "mobile-visible" : ""} ${bodyMode?"body-editor "+((tab==="surface"||tab==="theme")?"body-background":"body-content"):""}`}>
          <div className="editor-heading"><span>创作工作台</span>{dualCover&&!bodyMode?<div className="dual-edit-target"><button aria-pressed={!squareEditing} onClick={()=>{setDualView("horizontal");setSquareTarget(false);}}>编辑横图</button><button aria-pressed={squareEditing} onClick={()=>{setDualView("square");setSquareTarget(true);}}>编辑方图</button></div>:<small className="editor-mode-label">{bodyMode?'竖版正文':d.format==='wechat'?'横图封面':'竖版封面'}</small>}</div>
          <nav className="editor-tabs" aria-label="编辑步骤">
            {TABS.map((t) => (
              <button
                key={t.id}
                aria-label={bodyMode&&t.id==="copy"?"正文":t.name}
                aria-pressed={tab === t.id}
                onClick={() => {
                  setTab(t.id);
                  panelRef.current?.scrollTo({ top: 0 });
                }}
              >
                <b>{t.icon}</b>
                {bodyMode&&t.id==="copy"?"正文":t.name}
              </button>
            ))}
          </nav>
          <div id="body-editor-host"/>
          <div className="panel-scroll" ref={panelRef}>
            {squareEditing&&!bodyMode&&["copy","layout","elements"].includes(tab)&&<SquareControls design={d} onChange={update} selected={squareSelected} onSelect={setSquareSelected} extraLayers={squareExtraLayers} panel={tab}/>}
            {squareEditing&&!bodyMode&&["theme","surface"].includes(tab)&&<p className="square-shared-note">主题与背景同步应用到横图和方图；方图排版、文字和自选元素会保留。</p>}
            <div className="panel-heading" hidden={squareEditing&&!bodyMode}>
              <h1>{TABS.find((t) => t.id === tab)?.hint}</h1>
              <p>
                {tab === "copy"
                  ? "一段文字，一种心情。剩下的交给画面。"
                  : tab === "layout"
                    ? "先选一种叙事方式，再慢慢调整细节。"
                    : tab === "theme"
                      ? "从一张纸的颜色，开始今天的灵感。"
                      : "用一个小小的意象，让画面更有故事。"}
              </p>
            </div>
            {tab === "copy" && !squareEditing && (
              <>
                <div className="section-label">
                  文字内容<span>支持手动换行</span>
                </div>
                {field("title", "主标题", true)}
                {field("subtitle", "副标题", true)}
                {d.family === "classic" &&
                  field("quote", "原版引言 / 金句", true)}
                {field("eyebrow", "眉题 / 英文")}
                {field("issue", "期刊 / 编号")}
                {field("author", "作者 / 底部署名")}
                {field("footerText", "右下角角标（留空可隐藏）")}
                <div className="section-label">字体与节奏</div>
                <div className="font-set-grid">
                  {FONT_SETS.map((f) => (
                    <button
                      key={f.id}
                      aria-pressed={d.font === f.id}
                      onClick={() => update({ font: f.id })}
                    >
                      <strong>{f.name}</strong>
                      <span className={`font-demo font-${f.id}`}>
                        {f.sample}
                      </span>
                    </button>
                  ))}
                </div>
                <label className="ornament-toggle"><input type="checkbox" checked={d.autoEyebrow} onChange={e=>update({autoEyebrow:e.target.checked})}/>主标题自动翻译为大写英文</label><p className="quiet-note">{translationStatus} · 自动翻译会将主标题发送至 MyMemory；自动开启时，修改中文会更新英文；也可随时点击“翻译”。</p>

                <label className="field"><span>标题行距 <small>{(d.titleLineHeight??1.25).toFixed(2)}</small></span><input aria-label="标题行距" type="range" min="1" max="1.8" step=".05" value={d.titleLineHeight??1.25} onChange={e=>update({titleLineHeight:Number(e.target.value)})}/></label><label className="field"><span>段落间距 <small>{d.textGap??22}px</small></span><input aria-label="段落间距" type="range" min="0" max="48" value={d.textGap??22} onChange={e=>update({textGap:Number(e.target.value)})}/></label><p className="quiet-note">字体为系统组合，实际字形随设备字体变化；调整行距与段落间距不会改变标题字距。</p>
                {range("tracking", "标题字距", -2, 12, "px")}
                <div className="section-label">
                  品牌标识
                  <label className="switch">
                    <input
                      aria-label="显示品牌标识"
                      type="checkbox"
                      checked={d.showBrand}
                      onChange={(e) => update({ showBrand: e.target.checked })}
                    />
                    <span />
                  </label>
                </div>
                {d.showBrand && (
                  <>
                    {field("brand", "品牌名称")}
                    <div className="control-caption">原版品牌锚点</div>
                    <div className="segmented">
                      {(
                        [
                          ["top-left", "左上"],
                          ["top-right", "右上"],
                          ["bottom-left", "左下"],
                        ] as const
                      ).map(([id, name]) => (
                        <button
                          key={id}
                          aria-pressed={d.brandPosition === id}
                          onClick={() => update({ brandPosition: id })}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                    <div className="control-caption">徽章风格</div>
                    <div className="segmented">
                      {(
                        [
                          ["acid-splash","酸性撞色"],
                          ["comic-burst","漫画爆贴"],
                          ["mega-type","巨字宣言"],
                          ["chrome-flare","液态铬光"],
                          ["retro-ribbon","复古飘带"],
                          ["gold-dark", "曜石黑金"],
                          ["ivory-crimson", "象牙朱砂"],
                          ["frosted-glass", "磨砂琉璃"],
                          ["ruby-seal", "赤金印章"],
                          ["jade-ink", "青玉墨韵"],
                          ["cyber-neon", "赛博霓虹"],
                          ["platinum", "铂金银白"],
                          ["sunset", "落日琉光"],
                          ["sticker", "紫糖贴纸"],
                          ["chrome-cut", "铬金切片"],
                          ["orbital-mark", "轨道书星"],
                          ["editorial-block", "先锋字标"],
                          ["holo-ticket", "全息票签"],
                          ["soft-capsule", "软胶胶囊"],
                          ["monogram", "几何书章"],
 ["glass-ice","冰晶透明"],
 ["glass-smoke","烟灰玻璃"],
 ["glass-clear","透明描边"],
                        ] as const
                      ).map(([id, name]) => (
                        <button
                          key={id}
                          aria-pressed={d.brandTheme === id}
                          onClick={() => update({ brandTheme: id })}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <div className="quiet-note">
                  小提示：主标题建议 8—20 字，按 Enter
                  换行。长标题会自动缩小，避免超出画布。
                </div>
              </>
            )}
            {tab === "layout" && !squareEditing && (
              <>
                <div className="section-label">
                  排版方式<span>只调整文字与图形的位置</span>
                </div>
                <div className="composition-filters" aria-label="排版分类">
                  {(d.format==="wechat"?["全部", "左右", "上下", "居中"]:["全部", "上下", "居中"]).map((g) => (
                    <button
                      key={g}
                      aria-pressed={layoutGroup === g}
                      onClick={() => setLayoutGroup(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <div className="layout-grid live-layout-grid">
                  {COMPOSITIONS.filter(
                    (c) => (c.id.startsWith("p-")===(d.format!=="wechat"))&&(layoutGroup === "全部" || c.group === layoutGroup),
                  ).map((c) => (
                    <button
                      key={c.id}
                      aria-label={c.name}
                      aria-pressed={d.composition === c.id}
                      className={`layout-card ${d.composition === c.id ? "selected" : ""}`}
                      onClick={() => update({ composition: c.id,...(d.format==="wechat"?{horizontalComposition:c.id}:{portraitComposition:c.id}) })}
                    >
                      <LayoutPreview design={{ ...d, composition: c.id }} />
                      <span>
                        {c.name}
                        <small>{d.composition === c.id ? "✓" : ""}</small>
                      </span>
                      <p>{c.hint}</p>
                    </button>
                  ))}
                </div>
                {d.format==="wechat"&&<details className="legacy-layouts">
                  <summary>经典模板排版 · 保留原版</summary>
                  <div className="layout-grid live-layout-grid">
                    {LAYOUTS.filter((l) => l.family === "classic").map((l) => (
                      <button
                        key={l.id}
                        className={`layout-card ${d.composition === "legacy" && d.layout === l.id ? "selected" : ""}`}
                        onClick={() =>
                          update({ layout: l.id, composition: "legacy" })
                        }
                      >
                        <LayoutPreview
                          design={{ ...d, layout: l.id, composition: "legacy" }}
                        />
                        <span>{l.name}</span>
                      </button>
                    ))}
                  </div>
                </details>}
                <div className="quiet-note">
                  缩略图使用当前文案、颜色和元素实时绘制。切换主题会保留所选排版。
                </div>
              </>
            )}
            {tab === "theme" && (
              <>
                <div className="section-label">
                  主题风格<span>更换色彩与元素，保留排版</span>
                </div>
                <label className="theme-search">
                  <input
                    aria-label="搜索主题"
                    placeholder="搜索水纹、图书馆、雪山、3D…"
                    value={themeSearch}
                    onChange={(e) => setThemeSearch(e.target.value)}
                  />
                  {themeSearch && (
                    <button
                      aria-label="清空主题搜索"
                      onClick={() => setThemeSearch("")}
                    >
                      ×
                    </button>
                  )}
                </label>
                <div className="theme-category-grid" aria-label="主题分类">
                  {THEME_GROUPS.map((g) => (
                    <button
                      key={g.id}
                      aria-pressed={themeFilter === g.id}
                      onClick={() => setThemeFilter(g.id)}
                    >
                      {g.name}
                      <small>{g.families.length}</small>
                    </button>
                  ))}
                </div>
                <p className="theme-result-note">
                  {themeSearch
                    ? "全库搜索结果"
                    : "按分类浏览；默认展示精选组合"}
                </p>
                <div className="family-grid">
                  {FAMILIES.filter((f) =>
                    themeSearch.trim()
                      ? `${f.name} ${f.en} ${f.desc} ${THEME_GROUPS.filter(
                          (g) =>
                            (g.families as readonly string[]).includes(f.id),
                        )
                          .map((g) => g.name)
                          .join(" ")}`
                          .toLowerCase()
                          .includes(themeSearch.trim().toLowerCase())
                      : (
                          THEME_GROUPS.find((g) => g.id === themeFilter)
                            ?.families as readonly string[]
                        )?.includes(f.id),
                  ).map((f) => f.id.startsWith("motion") ? <MotionCard key={f.id} theme={f} selected={d.family===f.id} apply={()=>applyFamily(f.id)} preview={<CoverCanvas preview design={{...d,...PRESETS[f.id],format:"wechat",title:f.name,subtitle:f.desc,eyebrow:f.en,family:f.id,showBrand:false,showGuides:false,titleSize:68}}/>}/> : (
                    <button
                      key={f.id}
                      className={d.family === f.id ? "selected" : ""}
                      aria-pressed={d.family === f.id}
                      title={f.desc}
                      onClick={() => applyFamily(f.id)}
                    >
                      <span className="family-art">
                        <span className="theme-thumb">
                          <CoverCanvas
                            preview
                            design={{
                              ...d,
                              ...PRESETS[f.id],
                              title: f.name,
                              subtitle: f.desc,
                              eyebrow: f.en,
                              family: f.id,
                              showBrand: false,
                              showGuides: false,
                              titleSize: 68,
                            }}
                          />
                        </span>
                        <i>{d.family === f.id ? "✓ 已应用" : "应用风格 ↗"}</i>
                      </span>
                      <strong>{f.name}</strong>
                      <small>{f.en}</small>
                      <p>{f.desc}</p>
                    </button>
                  ))}
                </div>
                {d.family === "classic" && (
                  <div className="classic-controls">
                    <div className="section-label">
                      原版书籍意象套件<span>完整保留原始设计</span>
                    </div>
                    <label className="field">
                      <span>书籍主题</span>
                      <select
                        value={d.classicBook}
                        onChange={(e) =>
                          update({
                            classicBook: e.target.value,
                            classicElements: {},
                            elements: classicLayerIds(e.target.value),
                            hiddenElements: [],
                            layerTransforms: {},
                            showThemeArtwork: true,
                            showBook: true,
                            showTemplateArt: true,
                          })
                        }
                      >
                        {CLASSIC_BOOKS.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="sample-copy-button"
                      onClick={() => {
                        const b = CLASSIC_BOOKS.find(
                          (b) => b.id === d.classicBook,
                        )!;
                        update({
                          title: b.title,
                          subtitle: b.subtitle,
                          eyebrow: b.englishTitle,
                          author: b.author,
                          issue: b.issueNumber,
                          quote: b.quote,
                          titleSize: 54,
                        });
                      }}
                    >
                      使用这本书的原版文案 ↗
                    </button>
                    <label className="field">
                      <span>原版立体书造型</span>
                      <select
                        value={d.bookStyle}
                        onChange={(e) =>
                          update({
                            bookStyle: e.target.value as Design["bookStyle"],
                            showBook: true,
                            showThemeArtwork: true,
                          })
                        }
                      >
                        <option value="open-starlight-book">
                          翻开的星芒古籍
                        </option>
                        <option value="royal-sealed-tome">
                          烫金火漆精装书
                        </option>
                        <option value="stacked-classics">
                          典藏书堆与羽毛笔
                        </option>
                      </select>
                    </label>
                  </div>
                )}
                <div className="section-label">主题图案版本<span>保留原版 · 可自由切换</span></div><div className="segmented"><button onClick={()=>update({elements:["scene:"+d.family],showThemeArtwork:true})}>原版图案</button><button onClick={()=>update({elements:["emojiscene:"+d.family],showThemeArtwork:true})}>Emoji 场景版</button></div><p className="quiet-note">替换当前主题图层；也可在元素中单独添加 Emoji 场景。Emoji 外观随系统字体变化。</p>
                <div className="segmented">{RASTER_ART.filter(a=>a.family===d.family).map(a=><button key={a.id} onClick={()=>update({elements:["raster:"+a.id],showThemeArtwork:true,artOpacity:100})}>{a.style}透明元素</button>)}</div>
                <div className="section-label">
                  元素效果<span>颜色、阴影与发光</span>
                </div>
                <div className="segmented">
                  {(
                    [
                      ["line", "无阴影"],
                      ["painted", "立体阴影"],
                      ["luminous", "发光效果"],
                    ] as const
                  ).map(([id, name]) => (
                    <button
                      key={id}
                      aria-pressed={d.visualMode === id}
                      onClick={() => update({ visualMode: id })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <p className="quiet-note">
                  调整元素的整体阴影或光晕，元素本身的材质与颜色保留。
                </p>
                <label className="ornament-toggle">
                  <input
                    type="checkbox"
                    checked={d.ornament}
                    onChange={(e) => update({ ornament: e.target.checked })}
                  />
                  装帧增强 · 金线边框、角花与星尘
                </label>
              </>
            )}
            {tab === "surface" && (
              <>
                <div className="section-label">
                  封面底色<span>纯色或渐变</span>
                </div>
                <div className="segmented">
                  {(
                    [
                      ["solid", "纯色"],
                      ["linear", "线性渐变"],
                      ["radial", "中心渐变"],
                      ["mesh", "柔光渐变"], ["split", "左右拼色"],
                    ] as const
                  ).map(([id, name]) => (
                    <button
                      key={id}
                      aria-pressed={
                        d.fillMode === id ||
                        (id === "solid" && d.fillMode === "theme")
                      }
                      onClick={() => {setColorTarget("base");update({ fillMode: id, ...(["theme","solid"].includes(d.fillMode)&&id!=="solid"?{fillColor:d.fillColor||palette.bg,gradientColor:palette.accent,splitLeftEnd:palette.accent,splitRightEnd:d.fillColor||palette.bg,splitLeftGradient:true,splitRightGradient:true}:{}) });}}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                {["linear","radial","mesh"].includes(d.fillMode)&&<><div className="section-label">一键渐变搭配<span>同时设置两种颜色</span></div><div className="composition-filters" aria-label="渐变配色分类">{["深色","浅色","山海","霓虹","暖色","书卷"].map(g=><button key={g} aria-pressed={gradientGroup===g} onClick={()=>setGradientGroup(g)}>{g}</button>)}</div><div className="gradient-preset-grid">{GRADIENT_PRESETS.filter(g=>g.group===gradientGroup).map(g=><button key={g.name} aria-label={g.name+"渐变"} aria-pressed={d.fillColor===g.start&&d.gradientColor===g.end} onClick={()=>update({fillColor:g.start,gradientColor:g.end,palette:["浅色","书卷"].includes(g.group)?"new-0":"new-12"})}><span style={{background:`linear-gradient(${d.gradientAngle}deg,${g.start},${g.end})`}}/><small>{g.name}</small></button>)}</div><div className="quiet-note">选一张配色卡即可同时应用两种颜色；下方可继续自定义。</div></>}
                {d.fillMode==="split"&&<><div className="section-label">左右渐变拼色<span>两侧独立渐变 · 一键应用</span></div><div className="gradient-preset-grid">{[
["冰与火","#061d48","#59cced","#5c1029","#ffab59"],
["深渊电蓝", "#020916", "#173a6d", "#11102c", "#4b3b88"],
["墨夜赤铜", "#080f19", "#27384b", "#29120d", "#723d26"],
["暗海紫曜", "#041a24", "#164552", "#21112f", "#543471"],
["黑松鎏金", "#071811", "#284f35", "#231c0d", "#6c5425"],
["冷钢酒渍", "#0c1621", "#33465c", "#2b0c20", "#74334f"],
["玄青深玫", "#051d25", "#28535c", "#281024", "#62354f"],
["冥王星尘", "#080b1b", "#303659", "#231130", "#674467"],
["暗红孔雀", "#240c16", "#603341", "#071e24", "#275b63"],
["暗夜海港", "#06111e", "#1b3a55", "#17112b", "#493562"],
["铅灰琥珀", "#10171d", "#3d4b54", "#261809", "#6e4c20"],
["深空松蓝", "#07151e", "#27455e", "#0b211f", "#31534b"],
["曜紫焦糖", "#190e26", "#4e315d", "#27180f", "#68452b"],
["冷翡翠黑金", "#051a1a", "#23534b", "#201b0c", "#62502c"],
["午夜朱砂", "#050f21", "#253e63", "#2a1014", "#713c35"],
["深莓靛海", "#240e28", "#58345c", "#071a2c", "#264d73"],
["墨玉星紫", "#071b17", "#2c5044", "#1b112c", "#59446f"],

["极夜橙光", "#091227", "#344578", "#572313", "#ef9a41"],
["冰川石榴", "#123752", "#77afc4", "#42152e", "#b84c72"],
["墨蓝藤紫", "#0f203b", "#456e96", "#352544", "#9f76b7"],
["青柠电紫", "#153428", "#8fba54", "#271343", "#9062ce"],
["冷萃焦糖", "#122e35", "#588987", "#43291b", "#bb824d"],
["赤铜松石", "#49271e", "#c18a5b", "#0d3d43", "#58a5aa"],
["月白朱红", "#b5cbd9", "#f0f6fa", "#6a1e2b", "#cb6869"],
["樱雪靛蓝", "#d6becb", "#fff0ee", "#1f315d", "#7299c3"],
["青玉胭脂", "#6a9e95", "#d3ead6", "#824351", "#e6b4b3"],
["鸢尾杏黄", "#675785", "#c3b2da", "#b3874c", "#ffe1a5"],
["夜航珊瑚", "#0b293c", "#397ca1", "#602d36", "#e4937e"],
["竹影霞金", "#254637", "#82aa79", "#745037", "#dfbf87"],
["紫砂湖绿", "#582f38", "#aa7873", "#164941", "#6bad96"],
["银蓝冷粉", "#465c77", "#c1d4e5", "#a26e8b", "#f5d9e5"],
["玛瑙青金", "#193a4e", "#588a9a", "#5b1739", "#b86e96"],
["深紫熔岩", "#241238", "#714b9c", "#5c1f15", "#ea7941"],
["烟灰薄荷", "#29343f", "#8696a7", "#32645e", "#ace2cb"],
["海雾杏花", "#82a9b4", "#d5edf0", "#c69f87", "#ffe4cf"],
["金棕夜蓝", "#66502d", "#c8ad76", "#111c3a", "#536fa6"],
["水墨桃红", "#1d333b", "#7e9d9e", "#7a2e4b", "#d493ad"],
["星尘海盐", "#312b52", "#a292c6", "#668e9a", "#d8f0ee"],
["翡翠丁香", "#164339", "#71b29c", "#695381", "#cfb8dc"],
["黄昏海湾", "#57433d", "#d1a27a", "#143b50", "#6599b6"],
["黑莓香草", "#3c2342", "#946a98", "#c7b697", "#fff1d4"],

["深空赤焰", "#040f2a", "#3955a4", "#390d20", "#ef673b"],
["钴蓝香槟", "#102758", "#637fc3", "#665137", "#e5cf9b"],
["紫电青焰", "#251048", "#9c61df", "#073d45", "#6ee3ce"],
["墨绿琥珀", "#0c2822", "#4b8670", "#4f2c15", "#e6a251"],
["黑曜玫瑰", "#101624", "#394459", "#452137", "#d795ae"],
["海盐桃夭", "#c3e3e8", "#eef8f8", "#eab3ab", "#fff0d3"],
["薰衣草奶油", "#c5bae3", "#f0e9ff", "#e8d4a0", "#fff8df"],
["浅滩珊瑚", "#91cacb", "#dbf4e7", "#e69d90", "#ffdec2"],
["粉蓝云朵", "#afc8ec", "#f1f6ff", "#dbb1d9", "#ffe5ec"],
["抹茶杏仁", "#b6c6a2", "#e8eed9", "#d6b898", "#f8ead6"],
["雾紫冰川", "#282d52", "#869ac5", "#194853", "#8dc9ce"],
["孔雀晚霞", "#0b3443", "#378d9c", "#68273c", "#e28a76"],
["朱砂玄青", "#3d1722", "#ad4944", "#102c35", "#497e83"],
["青铜月白", "#293e34", "#a5af83", "#3b4252", "#c3d0df"],
["暗夜荧光", "#11142d", "#5652b9", "#193025", "#a3d66e"],
["莓果日光", "#3a1539", "#c461a0", "#5a301a", "#ffc36f"],
["北境炉火", "#142b43", "#76acc7", "#45251c", "#c97e46"],
["海军酒红", "#111d3a", "#566c9a", "#381728", "#a85c73"],
["星尘铬银", "#1e2142", "#7971ab", "#252e3b", "#bac8d2"],
["松针金砂", "#102f2a", "#57796b", "#493b23", "#c8ad70"],
["樱花薄荷", "#d99fac", "#ffe1e7", "#9bcab6", "#e9f7d9"],
["蓝莓柠檬", "#6977b0", "#c4cbed", "#d4ba61", "#fff1b7"],
["暖沙湖蓝", "#b98e65", "#f7d9b3", "#3d7b8a", "#a4dbdc"],
["银灰杏粉", "#8e9daa", "#e2e9ec", "#c0908c", "#f5d8c9"],

["极光暮紫","#052f36","#73d9bd","#28194a","#cb9bfb"],
["深海熔金","#08172e","#326fa1","#3a2919","#dcb66c"],
["薄荷莓果","#123c38","#a1dac7","#512942","#eeb1ce"],
["日落蓝调","#252255","#7f9ae0","#692b3e","#f4b988"],
["月光银砂","#172334","#a1bacb","#42382e","#e6cfaa"],
["黑金霓虹","#0d152b","#4f5fc2","#24152e","#d780b1"],
["松林赤霞","#102f2b","#609789","#4d1c29","#d77d72"]
].map(([name,l,le,r,re])=><button key={name} aria-pressed={d.fillColor===l&&d.splitLeftEnd===le&&d.gradientColor===r&&d.splitRightEnd===re&&d.splitLeftGradient&&d.splitRightGradient} aria-label={name+"左右渐变拼色"} onClick={()=>update({fillMode:"split",fillColor:l,splitLeftEnd:le,gradientColor:r,splitRightEnd:re,splitLeftGradient:true,splitRightGradient:true,gradientAngle:135,palette:[l,le,r,re].reduce((sum,c)=>sum+(parseInt(c.slice(1,3),16)*.2126+parseInt(c.slice(3,5),16)*.7152+parseInt(c.slice(5,7),16)*.0722),0)/4>160?"new-0":"new-12"})}><span style={{background:coverFill({...d,fillMode:"split",fillColor:l,splitLeftEnd:le,gradientColor:r,splitRightEnd:re,splitLeftGradient:true,splitRightGradient:true,gradientAngle:135},palette.bg)}}/><small>{name}</small></button>)}</div>
                </>}
                {d.fillMode==="split"&&<><label className="field">交接融合<input aria-label="交接融合" type="range" min="0" max="100" value={d.splitBlend??40} onChange={e=>update({splitBlend:Number(e.target.value)})}/><span>{d.splitBlend??40}%</span></label><div className="quiet-note">底色对应左半边，渐变颜色对应右半边；每侧可独立开启渐变。</div>{(["Left","Right"] as const).map(side=><div className="field" key={side}><label><input type="checkbox" checked={d[`split${side}Gradient`]} onChange={e=>update({[`split${side}Gradient`]:e.target.checked})}/>{side==="Left"?"左侧渐变":"右侧渐变"}</label>{d[`split${side}Gradient`]&&<label>渐变终点<input type="color" value={d[`split${side}End`]} onChange={e=>update({[`split${side}End`]:e.target.value})}/></label>}</div>)}</>}
                <div className="composition-filters color-targets" aria-label="配色作用位置"><button aria-pressed={colorTarget==="base"||["solid","theme"].includes(d.fillMode)} onClick={()=>setColorTarget("base")}>{d.fillMode==="split"?"选择左侧颜色":"选择底色"}</button>{!["solid","theme"].includes(d.fillMode)&&<><button aria-pressed={colorTarget==="gradient"} onClick={()=>setColorTarget("gradient")}>{d.fillMode==="split"?"选择右侧颜色":"选择渐变颜色"}</button><button onClick={()=>update({fillColor:d.gradientColor,gradientColor:d.fillColor||palette.bg,...(d.fillMode==="split"?{splitLeftEnd:d.splitRightEnd,splitRightEnd:d.splitLeftEnd,splitLeftGradient:d.splitRightGradient,splitRightGradient:d.splitLeftGradient}:{})})}>交换两色 ⇄</button></>}</div>
                <div className="quiet-note">下面的色卡将应用到{d.fillMode==="split"?(colorTarget==="gradient"?"右侧颜色":"左侧颜色"):colorTarget==="gradient"&&!["solid","theme"].includes(d.fillMode)?"渐变颜色":"底色"}，其它颜色保持不变。</div>
                <div className="fill-colors">
                  <label>
                    {d.fillMode==="split"?"左侧颜色":"底色"}
                    <input
                      aria-label={d.fillMode==="split"?"左侧颜色":"底色"}
                      onFocus={()=>setColorTarget("base")} onPointerDown={()=>setColorTarget("base")}
                      type="color"
                      value={d.fillColor || palette.bg}
                      onChange={(e) =>
                        update({
                          fillColor: e.target.value,
                          fillMode:
                            d.fillMode === "theme" ? "solid" : d.fillMode,
                        })
                      }
                    />
                  </label>
                  {!["theme", "solid"].includes(d.fillMode) && (
                    <label>
                      {d.fillMode==="split"?"右侧颜色":"渐变颜色"}
                      <input
                        aria-label={d.fillMode==="split"?"右侧颜色":"渐变颜色"}
                        onFocus={()=>setColorTarget("gradient")} onPointerDown={()=>setColorTarget("gradient")}
                        type="color"
                        value={d.gradientColor}
                        onChange={(e) =>
                          update({ gradientColor: e.target.value })
                        }
                      />
                    </label>
                  )}
                </div>
                {["linear","split"].includes(d.fillMode) && (
                  <>
                    <label className="catalog-select">
                      渐变方向
                      <select
                        aria-label="渐变方向"
                        value={d.gradientAngle}
                        onChange={(e) =>
                          update({ gradientAngle: Number(e.target.value) })
                        }
                      >
                        {[
                          [0, "向上"],
                          [45, "右上"],
                          [90, "向右"],
                          [135, "右下"],
                          [180, "向下"],
                          [225, "左下"],
                          [270, "向左"],
                          [315, "左上"],
                        ].map(([v, n]) => (
                          <option key={v} value={v}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                <div className="section-label">
                  背景色卡<span>应用到当前选中的背景颜色</span>
                </div>
                <div className="palette-grid">
                  {(showAllPalettes
                    ? PALETTES
                    : PALETTES.filter(
                        (p) =>
                          p.family === d.family ||
                          p.id === d.palette ||
                          [
                            "new-0",
                            "new-12",
                            "new-18",
                            "new-22",
                            "new-38",
                            "new-45",
                          ].includes(p.id),
                      )
                  ).map((p) => (
                    <button
                      key={p.id}
                      aria-label={p.name}
                      title={p.name}
                      aria-pressed={(colorTarget==="gradient"&&!["solid","theme"].includes(d.fillMode)?d.gradientColor:d.fillColor||palette.bg)===p.bg}
                      className={(colorTarget==="gradient"&&!["solid","theme"].includes(d.fillMode)?d.gradientColor:d.fillColor||palette.bg)===p.bg?"selected":""}
                      onClick={() => update(colorTarget==="gradient"&&!["solid","theme"].includes(d.fillMode)?{gradientColor:p.bg}:{fillColor:p.bg,fillMode:d.fillMode==="theme"?"solid":d.fillMode})}
                    >
                      <span style={{ background: p.bg, color: p.ink }}>
                        <b>Aa</b>
                        <i style={{ background: p.accent }} />
                        {(colorTarget==="gradient"&&!["solid","theme"].includes(d.fillMode)?d.gradientColor:d.fillColor||palette.bg)===p.bg&&<em>✓</em>}
                      </span>
                      <small>{p.name}</small>
                    </button>
                  ))}
                </div>
                <button
                  className="catalog-more"
                  onClick={() => setShowAllPalettes(!showAllPalettes)}
                >
                  {showAllPalettes
                    ? "收起配色"
                    : "查看全部配色（" + PALETTES.length + "）"}
                </button>
                <div className="section-label">
                  背景图案
                  <button
                    className="pattern-visibility"
                    aria-label={
                      d.watermarkVisible ? "隐藏背景图案" : "显示背景图案"
                    }
                    aria-pressed={d.watermarkVisible}
                    onClick={() =>
                      update({ watermarkVisible: !d.watermarkVisible })
                    }
                  >
                    {d.watermarkVisible ? "◉ 显示中" : "⊘ 已隐藏"}
                  </button>
                </div>
                <div className="composition-filters" aria-label="背景图案类型">
                  {["平铺纹样", "整幅背景", "组合背景"].map((g) => (
                    <button
                      key={g}
                      aria-pressed={patternGroup === g}
                      onClick={() => setPatternGroup(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <div className="watermark-grid">
                  {WATERMARKS.filter(
                    (w) =>
                      w.id === "none" ||
                      (patternGroup === "整幅背景"
                        ? w.id.startsWith("scene-")
                        : patternGroup === "组合背景"
                          ? w.id.startsWith("mix-")
                          : !w.id.startsWith("scene-") &&
                            !w.id.startsWith("mix-")),
                  ).map((w) => (
                    <button
                      key={w.id}
                      aria-pressed={d.watermark === w.id}
                      onClick={() =>
                        update({ watermark: w.id, watermarkVisible: true })
                      }
                    >
                      <div className={`watermark-sample stamp-${w.id}`}>
                        <SurfacePattern
                          kind={w.id}
                          color="#c4b58e"
                          scale={55}
                        />
                      </div>
                      {w.name}
                    </button>
                  ))}
                </div>
                {d.watermark !== "none" && (
                  <>
                    {range("watermarkOpacity", "图案透明度", 0, 70, "%")}{" "}
                    {range(
                      "watermarkScale",
                      d.watermark.startsWith("scene-") ||
                        d.watermark.startsWith("mix-")
                        ? "背景缩放"
                        : "图案大小",
                      50,
                      200,
                      "%",
                    )}
                    <label className="fill-colors">
                      图案颜色
                      <input
                        aria-label="图案颜色"
                        type="color"
                        value={d.watermarkColor || palette.accent}
                        onChange={(e) =>
                          update({ watermarkColor: e.target.value })
                        }
                      />
                    </label>
                  </>
                )}
                <details className="legacy-layouts">
                  <summary>更多背景纹理 · 保留原版</summary>
                  <label className="catalog-select">
                    背景风格
                    <select
                      aria-label="背景风格"
                      value={familyFilter}
                      onChange={(e) =>
                        setFamilyFilter(e.target.value as Family | "all")
                      }
                    >
                      <option value="all">全部背景</option>
                      {FAMILIES.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="background-grid">
                    {BACKGROUNDS.filter(
                      (b) =>
                        familyFilter === "all" || b.family === familyFilter,
                    ).map((b) => (
                      <button
                        key={b.id}
                        aria-pressed={d.background === b.id}
                        onClick={() => update({ background: b.id })}
                      >
                        <span
                          className={`background-sample pattern-${b.pattern}`}
                          style={
                            {
                              "--accent": palette.accent,
                              "--paper": palette.bg,
                              background: b.gradient || palette.bg,
                            } as React.CSSProperties
                          }
                        >
                          <i className="cover-background" />
                        </span>
                        <small>{b.name}</small>
                      </button>
                    ))}
                  </div>
                </details>
              </>
            )}
            {tab === "elements" && !squareEditing && (
              <>
                <label className="search-field">
                  <span>⌕</span>
                  <input
                    aria-label="搜索元素"
                    placeholder="搜索山水、科技、书卷…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  {query && (
                    <button aria-label="清空搜索" onClick={() => setQuery("")}>
                      ×
                    </button>
                  )}
                </label>
                <div className="asset-group-grid" aria-label="元素分类">{assetGroups.map(([id,name])=><button key={id} aria-pressed={assetGroup===id} onClick={()=>{setAssetGroup(id);setCategory('all');setQuery('');}}>{name}<small>{MOTIFS.filter(m=>id==='all'||assetCategory(m)===id).length}</small></button>)}</div>
                <div className="category-tabs"><button aria-pressed={category==="all"} onClick={()=>setCategory("all")}>全部位置<small>{MOTIFS.filter(matchesAsset).length}</small></button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      aria-pressed={category === c.id}
                      onClick={() => setCategory(c.id)}
                    >
                      {c.name}
                      <small>
                        {
                          MOTIFS.filter(
                            (m) => m.category === c.id && matchesAsset(m),
                          ).length
                        }
                      </small>
                    </button>
                  ))}
                </div>
                <div className="element-grid">
                  {shownMotifs.map((m) => (
                    <button
                      key={m.id}
                      aria-pressed={d.elements.includes(m.id)}
                      className={d.elements.includes(m.id) ? "selected" : ""}
                      onClick={() => toggleMotif(m.id)}
                    >
                      <div>
                        <MotifArt
                          id={m.id}
                          color={palette.accent}
                          thumbnail
                          mode={d.visualMode}
                        />
                      </div>
                      <span>{m.name}</span>
                      {d.elements.includes(m.id) && <i>✓</i>}
                    </button>
                  ))}
                </div>
                {!shownMotifs.length && (
                  <div className="empty-state">
                    还没找到这个意象。
                    <br />
                    试试“山”“月”“数据”，或切换分类。
                  </div>
                )}
                <div className="section-label">
                  画面中的元素
                  <button
                    className="text-button"
                    disabled={!d.elements.length}
                    onClick={() =>
                      update({
                        elements: [],
                        hiddenElements: [],
                        showBook: false,
                        showTemplateArt: false,
                        classicElements: {
                          center: "none",
                          side: "none",
                          sky: "none",
                          bottom: "none",
                        },
                      })
                    }
                  >
                    清空
                  </button>
                </div>
                <LayerPanel design={d} onChange={update} onAdd={openElements} />
                {range("artOpacity", "元素浓度", 10, 100, "%")}
                {range("artScale", "元素大小", 60, 140, "%")}
                <div className="quiet-note">
                  同一位置可叠加多个元素。选中主题后，可逐层隐藏、删除、替换，也可以继续添加。
                </div>
              </>
            )}
          </div>
          <footer className="editor-footer">
            <span>创作会自动保存在此浏览器</span>
            <button
              className="text-button"
              onClick={() => {
                setHistory(h=>({past:[...h.past,h.present].slice(-60),present:structuredClone(INITIAL),future:[]}));
                setSquareTarget(false);setDualView("both");setSelectedElement("");setSquareSelected("text:title");setBodyMode(false);setTab("copy");
                setMessage("已恢复初始设计，可撤销。");
              }}
            >
              重新开始
            </button>
          </footer>
        </aside>
        <main className={`preview-area ${bodyMode?"body-mode":""}`}>
          <div className="preview-top">
            <div>
              <h2>
                让灵感，慢慢成形<span>实时预览</span></h2><div className="segmented format-tabs" aria-label="创作画幅">{([['wechat','公众号横图'],['portrait','竖版图文封面']] as const).map(([id,name])=><button key={id} aria-pressed={!bodyMode&&(d.format===id||(id==="portrait"&&d.format==="square"))} onClick={()=>{setBodyMode(false);if(id===d.format)return;setCrop(false);setLayoutGroup('全部');update({...((d.formatSettings?.[id])||(id==='portrait'?portraitDefaults(d):formatSnapshot(INITIAL))),format:id,formatSettings:{...d.formatSettings,[d.format==='wechat'?'wechat':'portrait']:formatSnapshot(d)},composition:id==='wechat'?(d.horizontalComposition||'left'):(d.portraitComposition||'p-editorial'),...(d.format==='wechat'?{horizontalComposition:d.composition}:{portraitComposition:d.composition})});}}>{name}</button>)}<button aria-pressed={bodyMode} onClick={()=>{setBodyMode(true);setTab("copy");}}>竖版正文</button></div>
            </div>
            <div className="history-actions">
              <button
                aria-label="撤销"
                title="撤销 ⌘Z"
                disabled={!history.past.length}
                onClick={undo}
              >
                ↶
              </button>
              <button
                aria-label="重做"
                title="重做 ⇧⌘Z"
                disabled={!history.future.length}
                onClick={redo}
              >
                ↷
              </button>
            </div>
          </div>
          {bodyMode&&<Suspense fallback={<p>正在打开正文工作台…</p>}><MarkdownStudio design={d} panel={tab} onChange={update}/></Suspense>}
          {!bodyMode&&(hasOverflow||(dualCover&&squareOverflow)) && (
            <p className="overflow-notice" role="status">
              文案超出安全区域，请精简文字、减少换行或调小字号。
            </p>
          )}
          <div className="canvas-stage" ref={stageRef}>
            <div className="canvas-topbar">{d.format==="wechat"&&<label className="cover-mode-select"><span>封面</span><select aria-label="公众号封面模式" value={dualCover?'dual':'single'} onChange={e=>{update({wechatCoverMode:e.target.value as 'single'|'dual'});setCrop(false);setDualView('both');setSquareTarget(false);}}><option value="single">标准横图</option><option value="dual">横图＋方图</option></select></label>}{dualCover&&<div className="dual-view-tabs" aria-label="画布查看方式">{([['both','完整拼图'],['horizontal','横图'],['square','方图']] as const).map(([id,name])=><button key={id} aria-pressed={dualView===id} onClick={()=>{setDualView(id);if(id!=="both")setSquareTarget(id==="square");}}>{name}</button>)}</div>}<span className="canvas-top-hint">{dualCover?'横封面裁左侧 · 方封面裁右侧 · 避开分隔带':'实时画布'}</span></div>
            <div className="canvas-meta">
              <span>
                {squareEditing?"方图专属排版":COMPOSITIONS.find((c) => c.id === d.composition)?.name ||
                  activeLayout.name}
              </span>
              <span>{d.format==="portrait"?"小红书 / 公众号贴图 · 3:4":d.format==="square"?"公众号贴图 · 3:4":dualCover?"左侧横图＋右侧方图":"公众号头图 · 2.35:1"}</span>
            </div>

            <div
              className="scaled-canvas"
              style={{ width: viewWidth * scale, height: canvasHeight * scale,overflow:"hidden" }}
            >
              <div
                style={{
                  width: viewWidth,
                  height: canvasHeight,
                  overflow:"hidden",
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <div ref={canvasRef} className="cover-export-sheet" style={{position:"relative",width:canvasWidth,height:canvasHeight,marginLeft:dualCover&&dualView==="square"?-1040:0}}>
                <CoverCanvas
                  design={d}
                  moveCopyGroup={moveCopyGroup} onLayersChange={receiveLayers}
                  onOverflow={setHasOverflow}
                  editable={moveElements&&!busy}
                  onSelectLayer={id=>{setSelectedElement(id);setSquareTarget(false);}}
                  onTransform={(id,t)=>update({layerTransforms:{...d.layerTransforms,[id]:{...d.layerTransforms[id],...t}}})}
                />
                {dualCover&&<div className="dual-separator" aria-label="裁剪分隔带"/>}
                {dualCover&&<div className="dual-square-panel"><div style={{transform:"scale(.426)",transformOrigin:"top left",width:1000,height:1000}}><SquareCover design={d} moveCopyGroup={moveCopyGroup} onLayersChange={receiveSquareLayers} onOverflow={setSquareOverflow} editable={moveElements&&!busy} onSelectLayer={id=>{setSquareSelected(id);setSquareTarget(true);}} onTransform={(id,t)=>update({squareTransforms:{...d.squareTransforms,[id]:{...d.squareTransforms?.[id],...t}}})}/></div></div>}
                </div>
              </div>
              {crop && d.format==="wechat" && !dualCover && (
                <div className="square-crop" aria-label="方图裁切区域" />
              )}
            </div>
            <div className="element-move-toolbar"><label><input type="checkbox" checked={moveElements} onChange={e=>setMoveElements(e.target.checked)}/>自由移动</label><label title="开启后，拖动文字会连同边线和底框一起移动；关闭后可单独移动文字"><input type="checkbox" checked={moveCopyGroup} onChange={e=>setMoveCopyGroup(e.target.checked)}/>文案整体移动</label>{moveElements&&<><select aria-label="选中元素" value={toolbarSelected} onChange={e=>setToolbarSelected(e.target.value)}><option value="">点击文字、图案或装饰手柄</option>{toolbarLayers.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}{[['title','主标题'],['subtitle','副标题'],['eyebrow','眉题'],['author','作者'],['issue','期数'],['quote','引用'],['footerText','页脚'],['brand','品牌']].map(([key,name])=><option key={key} value={'text:'+key}>{name}</option>)}{toolbarElements.map(id=><option key={id} value={id}>{MOTIFS.find(m=>m.id===id)?.name||id}</option>)}</select>{toolbarSelected&&(toolbarElements.includes(toolbarSelected)||toolbarSelected.startsWith("text:"))&&<><label>大小<input aria-label="选中元素大小" type="range" min="10" max="300" value={toolbarTransforms[toolbarSelected]?.scale||100} onChange={e=>updateToolbar({layerTransforms:{...toolbarTransforms,[toolbarSelected]:{...(toolbarTransforms[toolbarSelected]||{x:0,y:0,scale:100}),scale:Number(e.target.value)}}})}/></label><input aria-label="元素大小百分比" type="number" min="10" max="300" value={toolbarTransforms[toolbarSelected]?.scale||100} onChange={e=>updateToolbar({layerTransforms:{...toolbarTransforms,[toolbarSelected]:{...(toolbarTransforms[toolbarSelected]||{x:0,y:0,scale:100}),scale:Math.max(10,Math.min(300,Number(e.target.value)||100))}}})}/><label>透明度<input aria-label="选中元素透明度" type="range" min="0" max="100" value={toolbarTransforms[toolbarSelected]?.opacity??100} onChange={e=>updateToolbar({layerTransforms:{...toolbarTransforms,[toolbarSelected]:{...(toolbarTransforms[toolbarSelected]||{x:0,y:0,scale:100}),opacity:Number(e.target.value)}}})}/></label><input aria-label="元素透明度百分比" type="number" min="0" max="100" value={toolbarTransforms[toolbarSelected]?.opacity??100} onChange={e=>updateToolbar({layerTransforms:{...toolbarTransforms,[toolbarSelected]:{...(toolbarTransforms[toolbarSelected]||{x:0,y:0,scale:100}),opacity:Math.max(0,Math.min(100,Number(e.target.value)))}}})}/><button className={"layer-eye "+(toolbarIsHidden?"is-hidden":"is-visible")} aria-label={toolbarIsHidden?"显示选中图层":"隐藏选中图层"} aria-pressed={!toolbarIsHidden} onClick={toggleToolbarVisibility}>{toolbarIsHidden?"◌ 已隐藏":"◉ 显示中"}</button><button onClick={()=>updateToolbar({layerTransforms:{...toolbarTransforms,[toolbarSelected]:{x:0,y:0,scale:100}}})}>复位</button></>}</>}<button className="reset-all-layers" title="恢复所有文字和元素的标准位置与大小" onClick={()=>updateToolbar({layerTransforms:{}})}>全部复位</button>{moveElements&&<span>拖动图案移动；按住 Shift 拖动可缩放</span>}</div>
            <div className="canvas-toolbar">
              <span>
                {Math.round(scale * 100)}%<i />
                {d.format==="portrait"?"1080 × 1440":d.format==="square"?"1080 × 1440":dualCover?"2932 × 852":"2000 × 852"} px · PNG
              </span>
              <label>
                <input
                  type="checkbox"
                  checked={d.showGuides}
                  onChange={(e) => update({ showGuides: e.target.checked })}
                />
                安全线
              </label>
              <label hidden={dualCover||d.format!=="wechat"}>
                <input
                  type="checkbox"
                  checked={crop}
                  onChange={(e) => setCrop(e.target.checked)}
                />
                方图裁切
              </label>
            </div>
          </div>
          <div className="below-canvas">
            <WeChatPreview design={d} onChange={update} />
            <section className="layer-panel">
              <header>
                <h3>{squareEditing?"当前主题与图层 · 方图":"当前主题与图层"}</h3>
                <button onClick={() => setShowLayers(!showLayers)}>
                  {showLayers ? "收起面板" : "展开面板"}
                </button>
              </header>
              {showLayers && (
                <>{squareEditing?<SquareLayers design={d} onChange={update} onEdit={id=>{setSquareSelected(id);setTab('copy');}} onAdd={()=>setTab('elements')}/>:<LayerPanel design={d} onChange={update} onAdd={openElements} />}</>
              )}
            </section>
          </div>
          <div className="preview-bottom">
            <span>
              {FAMILIES.length} 类风格 · {COMPOSITIONS.length} 种独立排版 ·{" "}
              {MOTIFS.length} 个意象
            </span>
            <span>在方寸之间，认真表达。</span>
          </div>
        </main>
      </div>
      <button
        className="mobile-toggle"
        onClick={() => setMobilePanel(!mobilePanel)}
      >
        {mobilePanel ? "查看画布 ↗" : "打开编辑器 ☷"}
      </button>
      {message && (
        <div className="toast" role="status">
          {message}
          <button aria-label="关闭提示" onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
export default App;
