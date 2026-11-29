"use client";

import { ArrowDown, ArrowUp, GripVertical, RotateCcw, Star } from "lucide-react";
import Image from "next/image";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import type { ProductExplorerProductOption } from "@/components/admin/pages/ProductExplorerEditor";
import {
  DEFAULT_FEATURED_MACHINES_CONTENT,
  normalizeFeaturedMachinesContent,
  type FeaturedMachinesContent,
} from "@/lib/featured-machines/config";

type Props = {
  content: FeaturedMachinesContent;
  productOptions: ProductExplorerProductOption[];
  onChange(content: FeaturedMachinesContent): void;
};

const fieldClass = "mt-1 h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-xs outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/15";
const textAreaClass = "mt-1 w-full rounded-md border border-neutral-300 bg-white px-2 py-2 text-xs outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/15";
const sectionClass = "rounded-lg border border-neutral-200 bg-white p-4";

function cloneDefaults() {
  return structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
}

export function FeaturedMachinesEditor({ content, productOptions, onChange }: Props) {
  function update<K extends keyof FeaturedMachinesContent>(key: K, value: FeaturedMachinesContent[K]) {
    onChange({ ...content, [key]: value });
  }

  function updateAppearance<K extends keyof FeaturedMachinesContent["appearance"]>(
    key: K,
    value: FeaturedMachinesContent["appearance"][K],
  ) {
    update("appearance", { ...content.appearance, [key]: value });
  }

  function updateMachine(index: number, changes: Partial<FeaturedMachinesContent["machines"][number]>) {
    update("machines", content.machines.map((machine, machineIndex) =>
      machineIndex === index ? { ...machine, ...changes } : machine,
    ));
  }

  function setMachines(machines: FeaturedMachinesContent["machines"]) {
    onChange(normalizeFeaturedMachinesContent({
      ...content,
      machines: machines.map((machine, index) => ({ ...machine, order: index })),
    }));
  }

  function moveMachine(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= content.machines.length) return;
    const machines = [...content.machines];
    [machines[index], machines[target]] = [machines[target], machines[index]];
    setMachines(machines);
  }

  function promoteMachine(index: number) {
    if (index === 0) return;
    const machines = [...content.machines];
    const [machine] = machines.splice(index, 1);
    machines.unshift(machine);
    setMachines(machines);
  }

  function reorderFromDrag(sourceId: string, targetIndex: number) {
    const sourceIndex = content.machines.findIndex((machine) => machine.id === sourceId);
    if (sourceIndex < 0 || sourceIndex === targetIndex) return;
    const machines = [...content.machines];
    const [machine] = machines.splice(sourceIndex, 1);
    machines.splice(targetIndex, 0, machine);
    setMachines(machines);
  }

  const appearanceNumbers: Array<[
    keyof FeaturedMachinesContent["appearance"],
    string,
    number,
    number,
    number,
  ]> = [
    ["maxWidth", "最大内容宽度", 960, 1920, 1],
    ["paddingY", "上下内边距", 48, 180, 1],
    ["cardGap", "卡片间距", 12, 48, 1],
    ["primaryColumnPercent", "主卡片列占比", 50, 64, 1],
    ["primaryCardHeight", "主卡片高度", 520, 760, 1],
    ["secondaryCardHeight", "次级卡片高度", 240, 380, 1],
    ["cardRadius", "卡片圆角", 0, 24, 1],
    ["eyebrowSize", "顶部小标题字号", 11, 20, 1],
    ["eyebrowWeight", "顶部小标题字重", 400, 800, 50],
    ["titleSize", "主标题字号", 40, 72, 1],
    ["titleWeight", "主标题字重", 400, 800, 50],
    ["subtitleSize", "副标题字号", 14, 28, 1],
    ["subtitleWeight", "副标题字重", 300, 800, 50],
    ["productTitleSize", "主设备标题字号", 22, 44, 1],
    ["productTitleWeight", "产品标题字重", 300, 800, 50],
    ["secondaryProductTitleSize", "次级设备标题字号", 18, 36, 1],
    ["technicalLabelSize", "技术标签字号", 10, 20, 1],
    ["technicalLabelWeight", "技术标签字重", 300, 800, 50],
    ["descriptionSize", "描述文字字号", 12, 22, 1],
    ["descriptionWeight", "描述文字字重", 300, 800, 50],
    ["animationDuration", "动画时间（毫秒）", 0, 1000, 10],
  ];

  const colorFields: Array<[keyof FeaturedMachinesContent["appearance"], string]> = [
    ["backgroundColor", "模块背景颜色"],
    ["gradientFrom", "渐变起始颜色"],
    ["gradientTo", "渐变结束颜色"],
    ["cardBackgroundColor", "卡片背景颜色"],
    ["textColor", "主文字颜色"],
    ["mutedTextColor", "辅助文字颜色"],
    ["subtitleColor", "副标题颜色"],
    ["productTitleColor", "产品标题颜色"],
    ["technicalLabelColor", "技术标签颜色"],
    ["descriptionColor", "描述文字颜色"],
    ["accentColor", "品牌强调颜色"],
  ];

  return (
    <div className="space-y-5" data-featured-machines-editor>
      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-neutral-900">Featured Machines 基础设置</h4>
            <p className="mt-1 text-[11px] text-neutral-500">修改这里只影响 Products 页面展示，不会改动产品资料。</p>
          </div>
          <button
            type="button"
            aria-label="恢复 Featured Machines 默认设置"
            onClick={() => onChange(cloneDefaults())}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700"
          >
            <RotateCcw size={14} />恢复默认
          </button>
        </div>
        <div className="mt-4 space-y-3">
          <label className="flex items-center gap-2 text-xs font-medium text-neutral-700">
            <input
              type="checkbox"
              aria-label="启用 Featured Machines 模块"
              checked={content.enabled}
              onChange={(event) => update("enabled", event.target.checked)}
            />
            启用 Featured Machines 模块
          </label>
          {([
            ["eyebrow", "顶部小标题"],
            ["title", "模块主标题"],
            ["topLinkLabel", "顶部按钮文字"],
            ["topLinkHref", "顶部按钮链接"],
          ] as Array<[keyof FeaturedMachinesContent, string]>).map(([key, label]) => (
            <label key={key} className="block text-xs font-medium text-neutral-600">{label}
              <input aria-label={label} value={String(content[key])} onChange={(event) => update(key, event.target.value as never)} className={fieldClass} />
            </label>
          ))}
          <label className="block text-xs font-medium text-neutral-600">模块副标题
            <textarea aria-label="模块副标题" rows={3} value={content.subtitle} onChange={(event) => update("subtitle", event.target.value)} className={textAreaClass} />
          </label>
          <label className="block text-xs font-medium text-neutral-600">模块背景图片
            <input aria-label="模块背景图片" value={content.backgroundImage} onChange={(event) => update("backgroundImage", event.target.value)} className={fieldClass} />
          </label>
          <label className="block text-xs font-medium text-neutral-600">模块背景图片说明
            <input aria-label="模块背景图片说明" value={content.backgroundImageAlt} onChange={(event) => update("backgroundImageAlt", event.target.value)} className={fieldClass} />
          </label>
          <MediaAssetPicker
            label="从媒体库选择模块背景图片"
            kind="image"
            onSelect={(media) => onChange({
              ...content,
              backgroundImage: media.url,
              backgroundImageAlt: media.altText || content.backgroundImageAlt,
            })}
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={content.animationEnabled} onChange={(event) => update("animationEnabled", event.target.checked)} />启用模块动画</label>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={content.appearance.gradientEnabled} onChange={(event) => updateAppearance("gradientEnabled", event.target.checked)} />启用背景渐变</label>
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <h4 className="text-sm font-bold text-neutral-900">外观与排版</h4>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {appearanceNumbers.map(([key, label, min, max, step]) => (
            <label key={key} className="text-xs font-medium text-neutral-600">{label}
              <input
                type="number"
                aria-label={label}
                min={min}
                max={max}
                step={step}
                value={Number(content.appearance[key])}
                onChange={(event) => updateAppearance(key, Number(event.target.value) as never)}
                className={fieldClass}
              />
            </label>
          ))}
          <label className="text-xs font-medium text-neutral-600">字体
            <select aria-label="字体" value={content.appearance.fontFamily} onChange={(event) => updateAppearance("fontFamily", event.target.value as FeaturedMachinesContent["appearance"]["fontFamily"])} className={fieldClass}>
              <option value="site">网站默认字体</option>
              <option value="arial">Arial</option>
              <option value="serif">Serif</option>
            </select>
          </label>
          <label className="text-xs font-medium text-neutral-600">按钮样式
            <select aria-label="按钮样式" value={content.appearance.buttonStyle} onChange={(event) => updateAppearance("buttonStyle", event.target.value as FeaturedMachinesContent["appearance"]["buttonStyle"])} className={fieldClass}>
              <option value="link">下划线链接</option>
              <option value="solid">品牌色按钮</option>
              <option value="outline">描边按钮</option>
            </select>
          </label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {colorFields.map(([key, label]) => (
            <label key={key} className="grid grid-cols-[40px_1fr] items-end gap-2 text-xs font-medium text-neutral-600">
              <input type="color" aria-label={`${label}选择器`} value={String(content.appearance[key])} onChange={(event) => updateAppearance(key, event.target.value as never)} className="h-9 w-10 rounded border" />
              <span>{label}<input aria-label={label} value={String(content.appearance[key])} onChange={(event) => updateAppearance(key, event.target.value as never)} className={fieldClass} /></span>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h4 className="text-sm font-bold text-neutral-900">三款旗舰设备</h4>
          <p className="mt-1 text-[11px] text-neutral-500">拖拽或使用上下按钮排序；第一张始终为左侧主旗舰设备。</p>
        </div>
        {content.machines.map((machine, index) => (
          <article
            key={machine.id}
            draggable
            data-testid="featured-machine-editor-card"
            data-machine-id={machine.id}
            onDragStart={(event) => event.dataTransfer.setData("text/featured-machine-id", machine.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              reorderFromDrag(event.dataTransfer.getData("text/featured-machine-id"), index);
            }}
            className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GripVertical size={17} className="text-neutral-400" aria-hidden="true" />
                <strong className="text-xs text-neutral-900">设备 {index + 1} · {machine.customName || machine.productSlug}</strong>
                {index === 0 ? <span className="rounded-full bg-lime-100 px-2 py-1 text-[10px] font-bold text-lime-800">主旗舰</span> : null}
              </div>
              <div className="flex gap-1.5">
                {index > 0 ? <button type="button" aria-label={`设为主旗舰 ${machine.customName}`} onClick={() => promoteMachine(index)} className="inline-flex items-center gap-1 rounded border border-lime-300 px-2 py-1 text-[10px] font-semibold text-lime-800"><Star size={12} />设为主旗舰</button> : null}
                <button type="button" aria-label={`上移设备 ${index + 1}`} disabled={index === 0} onClick={() => moveMachine(index, -1)} className="rounded border p-1 disabled:opacity-30"><ArrowUp size={14} /></button>
                <button type="button" aria-label={`下移设备 ${index + 1}`} disabled={index === content.machines.length - 1} onClick={() => moveMachine(index, 1)} className="rounded border p-1 disabled:opacity-30"><ArrowDown size={14} /></button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[180px_1fr]">
              <div className="relative aspect-square overflow-hidden rounded-md border border-neutral-200 bg-neutral-100">
                {machine.image ? <Image src={machine.image} alt={machine.imageAlt || machine.customName} fill sizes="180px" className="object-contain p-2" unoptimized /> : <span className="grid h-full place-items-center text-[11px] text-neutral-400">尚未选择图片</span>}
              </div>
              <div className="space-y-3">
                <label className="block text-xs font-medium text-neutral-600">关联产品
                  <select
                    aria-label={`设备 ${index + 1} 关联产品`}
                    value={machine.productId}
                    onChange={(event) => {
                      const product = productOptions.find((option) => option.id === event.target.value);
                      updateMachine(index, product ? {
                        productId: product.id,
                        productSlug: product.slug,
                        customName: product.name,
                        customDescription: product.summary,
                        image: product.image,
                        imageAlt: product.imageAlt,
                      } : { productId: "" });
                    }}
                    className={fieldClass}
                  >
                    <option value="">按产品 Slug 自动关联</option>
                    {productOptions.map((product) => <option key={product.id} value={product.id}>{product.name} · /products/{product.slug}</option>)}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={machine.enabled} onChange={(event) => updateMachine(index, { enabled: event.target.checked })} />显示该设备</label>
                  <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={machine.animationEnabled} onChange={(event) => updateMachine(index, { animationEnabled: event.target.checked })} />启用卡片动画</label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-medium text-neutral-600">展示编号<input aria-label={`设备 ${index + 1} 展示编号`} value={machine.number} onChange={(event) => updateMachine(index, { number: event.target.value })} className={fieldClass} /></label>
                  <label className="text-xs font-medium text-neutral-600">技术标签<input aria-label={`设备 ${index + 1} 技术标签`} value={machine.technicalLabel} onChange={(event) => updateMachine(index, { technicalLabel: event.target.value })} className={fieldClass} /></label>
                </div>
                <label className="block text-xs font-medium text-neutral-600">自定义产品名称<input aria-label={`设备 ${index + 1} 自定义产品名称`} value={machine.customName} onChange={(event) => updateMachine(index, { customName: event.target.value })} className={fieldClass} /></label>
                <label className="block text-xs font-medium text-neutral-600">自定义产品描述<textarea aria-label={`设备 ${index + 1} 自定义产品描述`} rows={3} value={machine.customDescription} onChange={(event) => updateMachine(index, { customDescription: event.target.value })} className={textAreaClass} /></label>
                <label className="block text-xs font-medium text-neutral-600">主图片地址<input aria-label={`设备 ${index + 1} 主图片地址`} value={machine.image} onChange={(event) => updateMachine(index, { image: event.target.value })} className={fieldClass} /></label>
                <div className="grid grid-cols-2 gap-2">
                  <MediaAssetPicker label={`设备 ${index + 1} 从媒体库选择主图片`} kind="image" onSelect={(media) => updateMachine(index, { image: media.url, imageAlt: media.altText || machine.imageAlt })} />
                  <MediaAssetPicker label={`设备 ${index + 1} 从媒体库选择手机图片`} kind="image" onSelect={(media) => updateMachine(index, { mobileImage: media.url })} />
                </div>
                <label className="block text-xs font-medium text-neutral-600">手机端图片地址<input aria-label={`设备 ${index + 1} 手机端图片地址`} value={machine.mobileImage} onChange={(event) => updateMachine(index, { mobileImage: event.target.value })} className={fieldClass} /></label>
                <label className="block text-xs font-medium text-neutral-600">图片替代文字<input aria-label={`设备 ${index + 1} 图片替代文字`} value={machine.imageAlt} onChange={(event) => updateMachine(index, { imageAlt: event.target.value })} className={fieldClass} /></label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    ["desktopScale", "桌面缩放", 0.5, 1.6, 0.01],
                    ["desktopX", "桌面水平偏移", -240, 240, 1],
                    ["desktopY", "桌面垂直偏移", -180, 180, 1],
                    ["mobileScale", "手机缩放", 0.5, 1.5, 0.01],
                    ["mobileX", "手机水平偏移", -120, 120, 1],
                    ["mobileY", "手机垂直偏移", -120, 120, 1],
                  ] as Array<[keyof typeof machine, string, number, number, number]>).map(([key, label, min, max, step]) => (
                    <label key={key} className="text-[10px] leading-4 text-neutral-500">{label}
                      <input type="number" aria-label={`设备 ${index + 1} ${label}`} min={min} max={max} step={step} value={Number(machine[key])} onChange={(event) => updateMachine(index, { [key]: Number(event.target.value) })} className={fieldClass} />
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-medium text-neutral-600">按钮文字<input aria-label={`设备 ${index + 1} 按钮文字`} value={machine.buttonLabel} onChange={(event) => updateMachine(index, { buttonLabel: event.target.value })} className={fieldClass} /></label>
                  <label className="text-xs font-medium text-neutral-600">自定义跳转链接<input aria-label={`设备 ${index + 1} 自定义跳转链接`} value={machine.customHref} onChange={(event) => updateMachine(index, { customHref: event.target.value })} className={fieldClass} /></label>
                </div>
                <label className="block text-xs font-medium text-neutral-600">卡片背景图片地址<input aria-label={`设备 ${index + 1} 卡片背景图片地址`} value={machine.cardBackground} onChange={(event) => updateMachine(index, { cardBackground: event.target.value })} className={fieldClass} /></label>
                <MediaAssetPicker label={`设备 ${index + 1} 从媒体库选择卡片背景`} kind="image" onSelect={(media) => updateMachine(index, { cardBackground: media.url })} />
                <label className="text-xs font-medium text-neutral-600">卡片背景颜色<input aria-label={`设备 ${index + 1} 卡片背景颜色`} value={machine.cardBackgroundColor} onChange={(event) => updateMachine(index, { cardBackgroundColor: event.target.value })} className={fieldClass} /></label>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
