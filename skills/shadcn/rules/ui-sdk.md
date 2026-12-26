# UI SDK

介绍 `ui-sdk` 项目的不同之处。从 `npx shadcn@latest info` 检查 `base` 字段。除本文所列差异外，UI SDK 遵循 [base-vs-radix.md](./base-vs-radix.md) 中的 Base UI 规则。

## 目录

- 阅读已安装的文档
- 将 ui-sdk 层放在最前面
- 组件组合：使用 render，无 nativeButton
- 无需 Provider
- Select（占位符设在根组件上）
- Slider（传入数组）
- Accordion 和 ToggleGroup（字符串值）
- Checkbox 的不确定状态
- Calendar（ISO 日期字符串）
- Combobox 标签
- Toast
- 弹层就地渲染
- 弹层方位
- 数据属性
- UI SDK 中没有的子组件

---

## 阅读已安装的文档

ui.shadcn.com 没有专门的 ui-sdk 页面。对于基于 UI SDK 基础组件构建的组件，`npx shadcn@latest docs <component>` 会链接到 ui-sdk.dev。对于 `card` 或 `badge` 等仅由 shadcn 提供的组件，它会链接到用法相同的 Base UI 页面。项目内也附带了与安装版本匹配的 UI SDK 文档：

- `node_modules/@ui-sdk/react/docs/llms.txt` 是文档索引。
- `node_modules/@ui-sdk/react/docs/components/<name>.md` 是单个组件的文档，例如 `select.md`。基础组件名称可能与 shadcn 文件不同：`ToggleGroup` 在 `toggle.md` 中，`RadioGroup` 在 `radio.md` 中，`DropdownMenu` 和 `ContextMenu` 在 `menu.md` 中，`InputOTP` 在 `otp-input.md` 中。

如果要使用在 shadcn 组件中没见过的属性，请先查看对应的文档页面。请勿阅读 `node_modules/@ui-sdk/*/dist`。

---

## 将 ui-sdk 层放在最前面

全局 CSS 文件以 `@layer ui-sdk;` 开头，并放在 `@import "tailwindcss"` 的上方。UI SDK 在该层添加少量运行时样式，例如隐藏已关闭的子组件。将它最先声明可让这些样式的优先级最低，因此自定义类可以覆盖默认样式。

**错误**：将该层移到导入语句之后，或移除该层。

```css
@import "tailwindcss";
@import "tw-animate-css";
@layer ui-sdk;
```

**正确**：

```css
@layer ui-sdk;

@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
```

根据 DESIGN.md 重写 CSS 文件时，请将此行保留在开头。

---

## 组件组合：使用 render，无 nativeButton

像 Base UI 一样使用 `render`。UI SDK 没有 `nativeButton` 属性，`render` 元素保留自身语义，因此 `<a>` 仍为链接。

**错误**：

```tsx
<DialogTrigger asChild>
  <Button>Open</Button>
</DialogTrigger>

<Button render={<a href="/docs" />} nativeButton={false}>
  Read the docs
</Button>
```

**正确**：

```tsx
<DialogTrigger render={<Button />}>Open</DialogTrigger>

<Button render={<a href="/docs" />}>Read the docs</Button>
```

---

## 无需 Provider

UI SDK 无需 `TooltipProvider` 或 `DirectionProvider`，也未导出这两者。Tooltip 可以独立工作，组件会读取页面上的排版方向（`<html>` 上设置 `dir="rtl"`）。

**错误**：

```tsx
import { TooltipProvider } from "@/components/ui/tooltip"

;<TooltipProvider>
  <App />
</TooltipProvider>
```

**正确**：

```tsx
<App />
```

---

## Select

按 UI SDK 文档所示，将 `placeholder` 放在 `Select` 上。无需像 Base UI 一样为它添加 `{ value: null }` 选项。`items` 是可选的。若选项来自数据，请传入它，这样列表展开前就能知道选项的标签。直接内联 `SelectItem` 子组件时可以省略。`multiple` 会使选值成为数组。

```tsx
const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
]

<Select items={items} placeholder="Select a fruit">
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      {items.map((item) => (
        <SelectItem key={item.value} value={item.value}>
          {item.label}
        </SelectItem>
      ))}
    </SelectGroup>
  </SelectContent>
</Select>
```

---

## Slider

即使只有一个滑块，也请传入数组。shadcn 的 `Slider` 会按数组项逐个渲染滑块。若传普通数字，会回退为在同一值上重叠两个滑块。视觉上看似正常，但会多出一个 Tab 停靠点。

**错误**：

```tsx
<Slider defaultValue={50} />
```

**正确**：

```tsx
<Slider defaultValue={[50]} />
<Slider defaultValue={[20, 80]} />
```

---

## Accordion 和 ToggleGroup

与 Base UI 相同，无 `type` 属性，需要多选时用 `multiple`，且 `defaultValue` 始终是数组。选项的值是字符串，因此按索引生成键时，请使用 `"0"`，不要用 `0`。

```tsx
<Accordion defaultValue={["item-1"]}>...</Accordion>
<Accordion multiple defaultValue={["item-1", "item-2"]}>...</Accordion>

<ToggleGroup defaultValue={["daily"]}>...</ToggleGroup>
<ToggleGroup multiple>...</ToggleGroup>
```

**错误**：

```tsx
<Accordion defaultValue={[0]}>
  <AccordionItem value={0}>...</AccordionItem>
</Accordion>
```

**正确**：

```tsx
<Accordion defaultValue={["0"]}>
  <AccordionItem value="0">...</AccordionItem>
</Accordion>
```

UI SDK 增加了两个属性：`collapsible={false}` 让已展开的 Accordion 项保持打开，`deselectable={false}` 防止单选 ToggleGroup 清空选中项。

`onValueChange` 接收 `(value, details)`，`details.reason` 表示变化的原因。

---

## Checkbox 的不确定状态

没有 `indeterminate` 属性。将 `"indeterminate"` 作为 `checked` 传入。例如，部分行被选中时，全选复选框使用的就是该状态。

**错误**：

```tsx
<Checkbox checked={allChecked} indeterminate={someChecked} />
```

**正确**：

```tsx
<Checkbox checked={someChecked ? "indeterminate" : allChecked} />
```

---

## Calendar

`Calendar` 是 UI SDK 自己的日历。它没有 `selected` 或 `onSelect`。`mode` 可设为 `single`（默认）、`multiple` 或 `range`。`value` 和 `onValueChange` 接受 `"2026-12-03"` 等 ISO 日期字符串，不接受 `Date` 对象。通过 `todayDate()` 获取今天的日期。

**错误**：

```tsx
const [date, setDate] = React.useState<Date | undefined>(new Date())

<Calendar mode="single" selected={date} onSelect={setDate} />
```

**正确**：

```tsx
import { type CalendarValue } from "@ui-sdk/react/calendar"
import { todayDate } from "@ui-sdk/react/date"

const [date, setDate] = React.useState<CalendarValue>(todayDate())

<Calendar value={date} onValueChange={setDate} />
```

---

## Combobox 标签

`ComboboxChip` 需要传入它所代表的 `value`。

```tsx
<ComboboxChips>
  {values.map((value) => (
    <ComboboxChip key={value} value={value}>
      {value}
    </ComboboxChip>
  ))}
</ComboboxChips>
```

---

## Toast

在靠近根节点处渲染一次 `Toaster`，并调用 `toast` 组件中的 `toast()`。这里不使用 `toast.add()`（Base UI）或 `sonner`。

**错误**：

```tsx
import { toast } from "sonner"

toast.add({ title: "Changes saved." })
```

**正确**：

```tsx
import { toast, Toaster } from "@/components/ui/toast"

// Once, in the app root.

;<Toaster>
  <App />
</Toaster>

toast("Event created", { description: "Friday at 10:00 AM" })
toast.success("Changes saved.")
toast.error("Couldn't save changes.")
toast("Message archived", {
  action: { label: "Undo", onAction: () => restore() },
})
```

---

## 弹层就地渲染

菜单、Popover、Select、Tooltip 和 Dialog 会就地渲染在触发器旁边，并通过 `popover` 属性或 `<dialog>` 进入顶层。因此：

- 外层元素的子选择器也会匹配已展开的弹层。例如，外层元素的 `*:w-full` 会把其中的 Popover 拉宽。可以像 `field.tsx` 一样用 `*:not-[:where([popover])]:w-full` 排除弹层，也可以将类写在子元素上。`:where()` 使排除条件不会增加选择器优先级，所以子元素自己的宽度类（如 `sm:w-[240px]`）仍然优先。
- 祖先元素的 `overflow-hidden` 不会裁剪弹层，`z-index` 也不会决定其顺序。无需添加 `z-50` 调整层叠。

---

## 弹层方位

`side` 支持 `top`、`bottom`、`left`、`right`、`start` 或 `end`。用 `start` 和 `end` 可以让位置随排版方向变化。没有 `inline-start` 或 `inline-end`。

打开弹层上的 `data-side` 始终表示物理方位。在从左到右的页面中，`side="start"` 会得到 `data-side="left"`。可用 `data-[side=left]:` 与 `data-[side=right]:` 设置样式。

---

## 数据属性

UI SDK 的布尔状态属性值为空字符串，例如 `data-selected=""`。shadcn 的 `data-selected:` 变体只匹配 `data-selected="true"`，因此不会匹配这些属性。请使用方括号写法。

**错误**：

```tsx
<div className="data-selected:bg-accent" />
```

**正确**：

```tsx
<div className="data-[selected]:bg-accent" />
```

`data-open:`、`data-closed:`、`data-checked:` 和 `data-unchecked:` 已支持匹配空值。

---

## UI SDK 中没有的子组件

请勿导入这些子组件。弹层就地渲染，无需通过 Portal 挂载到其他位置。

| Base UI 或 Radix 子组件 | UI SDK 中的对应做法 |
| --------------------------------------------------------- | ------------------------------------------ |
| `DialogPortal`、`DrawerPortal`、`DropdownMenuPortal` 等 | 无需使用，直接使用内容子组件。 |
| `TooltipProvider`、`DirectionProvider` | 无需使用。 |
| `SelectScrollUpButton`、`SelectScrollDownButton` | 无对应组件，列表可滚动。 |
| `ToastProvider`、`ToastViewport`、`useToastManager` | `Toaster`，或 `ToastRegion` 搭配 `toast()`。 |
| `useCarousel`                                             | `createCarouselController`.                |
| `CalendarDayButton`                                       | `CalendarDay`.                             |
| `sonner` | `toast` 组件。 |
