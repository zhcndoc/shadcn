# 聊天与消息

用于对话和聊天 UI 的组件。请组合使用这些组件，而不是手动编写气泡、滚动容器、分隔线或附件卡片。

安装：`npx shadcn@latest add message-scroller message bubble attachment marker trace code-block`

相同的组件名称和 props 同时适用于 `base` 和 `radix`；只有组合方式不同（`render` vs `asChild`）。参见 [base-vs-radix.md](./base-vs-radix.md)。

## 目录

- 可滚动线程使用 MessageScroller
- 消息行使用 Message
- 消息气泡使用 Bubble
- 附件使用 Attachment
- 系统备注和分隔线使用 Marker
- 助手活动使用 Trace
- 代码和工具输出使用 CodeBlock
- 内置流式传输、锚定和跳转到最新
- 逃生通道：滚动器 hooks

---

## 可滚动线程使用 MessageScroller

会滚动、跟随新消息、恢复位置，或跳转到某条消息的对话应使用 `MessageScroller`。不要自己搭建一个原始的 overflow 容器并手动连接滚动逻辑，也不要直接使用 `ScrollArea`。

各个部分需要按固定顺序嵌套。内容区的每个直接子元素都要包在 `MessageScrollerItem` 中，这样 scroller 才能测量、锚定、保持位置、跟踪可见性并跳转到它。`MessageScrollerButton` 位于 `MessageScroller` 内部，viewport 之后。

**不正确：**

```tsx
// 手写的滚动容器，带有手动的滚动到底部逻辑。
<div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto">
  <div className="flex flex-col gap-6 p-4">
    {messages.map((m) => (
      <ChatMessage key={m.id} message={m} />
    ))}
  </div>
</div>
```

**正确：**

```tsx
<MessageScrollerProvider autoScroll>
  <MessageScroller>
    <MessageScrollerViewport>
      <MessageScrollerContent>
        {messages.map((message) => (
          <MessageScrollerItem
            key={message.id}
            messageId={message.id}
            scrollAnchor={message.role === "user"}
          >
            <Message align={message.role === "user" ? "end" : "start"}>
              {/* ...消息内容... */}
            </Message>
          </MessageScrollerItem>
        ))}
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</MessageScrollerProvider>
```

---

## Message 行使用 Message

`Message` 布局单行：头像、标题、内容、页脚，并带有
对齐。使用 `MessageGroup` 将同一发送者连续的多行分组。不要
用 flex div 重新构建这一行。

`align="end"` 表示当前用户一侧；`align="start"` 表示其他所有人。

```tsx
<Message align="start">
  <MessageAvatar>
    <Avatar>
      <AvatarImage src={sender.avatar} alt={sender.name} />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  </MessageAvatar>
  <MessageContent>
    <MessageHeader>{sender.name}</MessageHeader>
    <Bubble>
      <BubbleContent>{text}</BubbleContent>
    </Bubble>
    <MessageFooter>{time}</MessageFooter>
  </MessageContent>
</Message>
```

---

## 消息表面使用 Bubble

有颜色的消息表面是 `Bubble` + `BubbleContent`，绝不是带有 `bg-muted` / `bg-primary` 并手动管理圆角的 styled `div`。

- `variant`：`default`、`secondary`、`muted`、`tinted`、`outline`、`ghost`、`destructive`。
- `align`：`start` 或 `end`（与 `Message` 的侧边一致）。

`BubbleReactions` 用于渲染反应集合。`side`（`top` | `bottom`）和 `align`（`start` | `end`）用于将其定位到气泡旁边。不要用绝对定位的 `Badge` 来布局反应。

**错误：**

```tsx
<div className="w-fit rounded-2xl bg-primary px-3 py-2 text-primary-foreground">
  {text}
</div>
```

**正确：**

```tsx
<Bubble variant="default" align="end">
  <BubbleContent>{text}</BubbleContent>
  <BubbleReactions side="bottom" align="end">
    <Badge variant="secondary">👍 2</Badge>
  </BubbleReactions>
</Bubble>
```

---

## 附件使用 Attachment

文件和图片附件使用 `Attachment`，而不是 `Item` 或自定义卡片。它会
携带上传状态，因此请将 `state` 绑定到真实状态，而不是单独渲染一个
spinner。

- `state`：`idle`、`uploading`、`processing`、`error`、`done`。`uploading` 和
  `processing` 会自动将 `shimmer` 动画应用到标题上。
- `size`：`default`、`sm`、`xs`。`orientation`：`horizontal`、`vertical`。
- 使用 `AttachmentGroup` 将多个附件排布在可滚动的一行中。

```tsx
<Attachment state="done">
  <AttachmentMedia variant="icon">
    <FileTextIcon />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>homepage-feedback.pdf</AttachmentTitle>
    <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentAction>
      <DownloadIcon />
    </AttachmentAction>
  </AttachmentActions>
</Attachment>
```

对于图片，请使用带有 `img` 子元素的 `<AttachmentMedia variant="image">`。

---

## 系统注释和分隔线使用 Marker

状态行（“Sarah joined the conversation”）、日期分隔符（“Today”）和
带标签的分隔符是 `Marker`，而不是 `Separator` 加一个居中的 span。

- `variant`：`default`（普通行）、`separator`（带两侧横线的居中标签）、`border`（带底部边框的行）。
- `MarkerIcon` 用于放置前置图标；`MarkerContent` 用于放置标签。

**错误：**

```tsx
<div className="flex items-center gap-3 py-2">
  <Separator className="flex-1" />
  <span className="text-xs text-muted-foreground">今天</span>
  <Separator className="flex-1" />
</div>
```

**正确：**

```tsx
<Marker variant="separator">
  <MarkerContent>Today</MarkerContent>
</Marker>
```

---

## 使用 Trace 展示助手活动

助手已执行或正在执行的操作，例如推理、工具调用、思维链、步骤、来源和文件读取，都在 `Trace` 中用 `TraceLine` 展示。每行记录一件事，可以附带详情。此类活动统一由 `Trace` 呈现，避免手写 `Collapsible` 或使用 `Marker`。

- 每行始终使用 `TraceLine`，其中包含 `TraceIcon` 和 `TraceTitle`，以及可选的 `TraceDescription`，用于显示数量、耗时或差异统计。`status` 设置在 `TraceLine` 上。辅助文本统一放在 `TraceDescription` 中。
- 用相应的触发器包裹需要交互的行：
  - 无需打开内容，单独使用 `TraceLine`
  - 可展开，按 `TraceCollapsible` > `TraceCollapsibleTrigger` > `TraceLine` 的顺序嵌套，然后添加 `TraceCollapsibleContent`。触发器自带箭头
  - 链接，使用 `<a href>` > `TraceLine`
  - 浮层，使用 `<SheetTrigger>` > `TraceLine`，Dialog、Drawer 和 Popover 也采用这个结构。在 React Aria 中，用 React Aria 的 `Button`，结构为 `<DialogTrigger><Button>` > `TraceLine`。
- 触发器必须保留实际按钮元素，因此触发器上不要使用 `asChild` 或 `render={<TraceLine />}`。
- 每个 `TraceCollapsibleTrigger` 都要有一个对应的 `TraceCollapsibleContent`。工具行在收到输出前是 `TraceLine`，收到后切换为 `TraceCollapsible`。
- 由连续的消息部分渲染出的各行归入一个 `Trace`。遇到文本部分或待审批的调用时结束这一组。组标题可以是上方的纯文本或一条可折叠的摘要。
- 待审批的调用（`approval-requested`）需要用户回答。在 `Trace` 外使用 `Item` 提问，将批准和拒绝按钮放在 `ItemActions` 中。参见 /docs/ai-elements/base/confirmation。用户答复后，工具部分恢复为普通行。
- 摘要（例如来源、任务或整个对话轮次）使用 `TraceCollapsible`，在它的 `TraceCollapsibleContent` 内放一个 `Trace`。根据子行设置父行的状态和标题。
- `status` 可设为 `"running"`、`"error"`、`"pending"`（尚未开始的计划步骤），也可以省略。标题应与状态一致，例如“正在运行”“已运行”“运行失败”。请用状态本身呈现变化，避免用 `opacity-*` 弱化整行。先将 SDK 状态映射成对应的值再传入。
- 仅在链接或浮层后添加 `TraceIcon`。链接在新标签页中打开时使用右上箭头，并在 `TraceTitle` 中加入 sr-only 文本“（在新标签页中打开）”。浮层使用向右箭头。
- 在 `TraceCollapsible` 上设置展开状态。使用 `defaultOpen`，或同时使用 `open` 和 `onOpenChange`（React Aria 使用 `defaultExpanded`，或同时使用 `isExpanded` 和 `onExpandedChange`）。
- 用 `Marker` 显示对话轮次间的备注和分隔线。
- 检查点标记用户可以返回的对话轮次。在该条消息后渲染一条 `Marker` 分隔线，其中的 Button 调用 `setMessages`，保留截至该轮的消息，包括该轮消息。参见 /docs/ai-elements/base/checkpoint。
- 文件夹由嵌套的 `Collapsible` 组成，每个文件夹占一行，文件用 `Button` 显示。参见 /docs/ai-elements/base/file-tree。助手只读取一个文件时，仍然使用 `TraceLine`。
- 用户消息使用带有 `align="end"` 的 `Message` 和 `Bubble`。助手回复也用 `Message` 显示。参见 /docs/ai-elements/base/message。
- 将各轮消息放在 MessageScroller 中，组成对话线程。将用户消息设为 `scrollAnchor`，用 `autoScroll` 跟随回复。参见 /docs/ai-elements/base/chat。
- 提示词输入使用 `InputGroup`，包含多行文本框、附件标签和提交按钮。参见 /docs/ai-elements/base/prompt-input。
- 建议使用 `Button`，通过 `sendMessage({ text })` 发送按钮标签。参见 /docs/ai-elements/base/suggestion。
- 模型选择器使用带有 `DropdownMenuRadioGroup` 的 `DropdownMenu`，旁边另放一个菜单选择推理强度。在 `sendMessage` 中通过 `body.model` 和 `body.effort` 发送选中的 ID。参见 /docs/ai-elements/base/model-selector。
- 行内引用用句子中的短 `Button` 打开 `HoverCard`，数据来自 `source-url` 部分。参见 /docs/ai-elements/base/inline-citation。回复后的来源列表仍使用来源模式。
- 上下文用量使用包含 `Progress` 的 `HoverCard`，从消息元数据 `usage` 中读取。窗口大小由模型的上限决定。参见 /docs/ai-elements/base/context。
- 如果用户要求工具、推理、思维链、任务、计划、来源或子智能体等 AI Elements 组件，请查看使用 Trace 构建的对应组件页面（例如 /docs/ai-elements/base/tool）。安装 `trace` 并复制组件组合。消息对应一个对话轮次（/docs/ai-elements/base/message）。聊天是消息滚动器中的对话线程（/docs/ai-elements/base/chat）。检查点使用 Marker（/docs/ai-elements/base/checkpoint）。文件树由嵌套的 Collapsible 组成（/docs/ai-elements/base/file-tree）。确认使用 Item（/docs/ai-elements/base/confirmation）。提示词输入框使用 Input Group（/docs/ai-elements/base/prompt-input）。建议使用 Button（/docs/ai-elements/base/suggestion）。模型选择器使用 Dropdown Menu（/docs/ai-elements/base/model-selector）。行内引用使用 Hover Card（/docs/ai-elements/base/inline-citation）。上下文使用 Hover Card 和 Progress（/docs/ai-elements/base/context）。

**错误示例：**

```tsx
const [open, setOpen] = useState(true)

<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger className="text-sm text-muted-foreground">
    {isStreaming ? "Thinking..." : "Thought for a few seconds"}
  </CollapsibleTrigger>
  <CollapsibleContent>{part.text}</CollapsibleContent>
</Collapsible>
```

**正确示例：**

```tsx
<TraceCollapsible>
  <TraceCollapsibleTrigger>
    <TraceLine status={running ? "running" : undefined}>
      <TraceIcon>
        <BrainIcon />
      </TraceIcon>
      <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
    </TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>{part.text}</TraceCollapsibleContent>
</TraceCollapsible>
```

**错误示例：** 工具行的输出可能还没有到达。

```tsx
<TraceCollapsible>
  <TraceCollapsibleTrigger>
    <TraceLine status={status}>…</TraceLine>
  </TraceCollapsibleTrigger>
  {output && <TraceCollapsibleContent>{output}</TraceCollapsibleContent>}
</TraceCollapsible>
```

**正确示例：** 在内容可展开前使用 `TraceLine`。

```tsx
function ToolRow({
  icon,
  title,
  status,
  output,
}: {
  icon: React.ReactNode
  title: string
  status?: "running" | "error"
  output?: string
}) {
  const line = (
    <TraceLine status={status}>
      <TraceIcon>{icon}</TraceIcon>
      <TraceTitle>{title}</TraceTitle>
    </TraceLine>
  )

  if (output === undefined) {
    return line
  }

  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm">
          <CodeBlockContent wrap className="max-h-64">
            {output}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}
```

**错误示例：** 触发器渲染成记录行，因此成了 span。

```tsx
<Sheet>
  <SheetTrigger asChild>
    <TraceLine>…</TraceLine>
  </SheetTrigger>
</Sheet>
```

**正确示例：** 显示来源时，每个链接分别包裹自己的记录行。

```tsx
<TraceCollapsible>
  <TraceCollapsibleTrigger>
    <TraceLine>
      <TraceIcon>
        <GlobeIcon />
      </TraceIcon>
      <TraceTitle>Used {sources.length} sources</TraceTitle>
    </TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>
    <Trace>
      {sources.map((source) => (
        <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
          <TraceLine>
            <TraceIcon>
              <GlobeIcon />
            </TraceIcon>
            <TraceTitle>
              {source.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </TraceTitle>
            <TraceIcon>
              <ArrowUpRightIcon />
            </TraceIcon>
          </TraceLine>
        </a>
      ))}
    </Trace>
  </TraceCollapsibleContent>
</TraceCollapsible>
```

---

## 使用 CodeBlock 显示代码和工具输出

用 `CodeBlock` 显示代码、终端输出、工具输入和输出、日志、堆栈跟踪和差异，无需手写 `<pre>`。

- `CodeBlockContent` 接收字符串。工具输出和错误使用 `wrap`，源代码使用 `lineNumbers`，并用 `max-h-*` 类限制高度。
- 在 `CodeBlock` 上设置 `variant="destructive"` 来显示错误，沿用组件的配色。
- 要显示差异和高亮行，将每行映射到一个 `CodeBlockLine`，并设置 `variant="added"`、`"removed"` 或 `"highlighted"`。
- 将要复制的文本作为 `value` 传给 `CodeBlockCopyButton`。
- Trace 行内的输出使用 `size="sm"`、`wrap` 和 `max-h-64`，让较长的输出在行内换行并滚动。文档、Markdown 围栏代码块和聊天回复使用默认尺寸。
- 头部按钮放在 `CodeBlockActions` 中。无头部时，将 `CodeBlockActions` 直接放进 `CodeBlock`，它会悬浮并在鼠标悬停时显示。
- `code-block` 会安装 `use-highlighted-code`。对于源代码，将 `useHighlightedCode(code, language)` 返回的各行映射到 `CodeBlockLine`。在服务端组件中改用 `await highlightCode(code, language)`。工具输出直接传入字符串即可。
- `startLine` 可为文件中间的代码片段设置起始行号。

**错误示例：**

```tsx
<pre className="rounded-md bg-muted p-3 font-mono text-xs whitespace-pre-wrap">
  {output}
</pre>
```

**正确示例：**

```tsx
<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle>Output</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={output} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent wrap className="max-h-72">
    {output}
  </CodeBlockContent>
</CodeBlock>
```

---

## 流式传输、锚定和跳转到最新内容都已内置

`MessageScroller` 处理了聊天 UI 通常会重复实现的行为。不要再写 `useStickToBottom` hook、`ResizeObserver`，或者手动计算 `scrollTop`。

- **在流式传输时跟随实时边缘。** 带有 `autoScroll` 的 `MessageScrollerProvider` 会让视图持续固定到新内容上，并在用户向上滚动时立即让出控制权。最后一条消息在流式 token 更新中持续变长时，也会自动跟随。
- **锚定一轮对话。** `MessageScrollerItem` 上的 `scrollAnchor` 会标记需要保持在视图中的那一行（通常是发起这一轮对话的用户消息）。
- **跳转到最新内容。** 当用户滚离当前视图时，`MessageScrollerButton` 会出现，并在点击后滚回去。`direction="end"`（默认）或 `direction="start"`。它是一个自主管理的控件，所以不要用你自己的滚动位置状态去控制它的显示。
- **无闪动地打开已保存的对话记录。** `defaultScrollPosition` 会在挂载后应用。当其值为 `"end"` 或 `"last-anchor"` 时，在目标位置生效前，视口会带有 `data-pending-scroll` 属性，带样式的视口会保持隐藏。如果希望服务端 HTML 中已有的消息在首次绘制时就显示在 `"end"`，请将以下脚本放到页面中，而不是基础组件中。`"last-anchor"` 和客户端获取的消息不适用此方法。请在视口上保留 `suppressHydrationWarning`。如果使用内容安全策略，请传入 `nonce`。

```tsx
const scrollToEndScript = `(function () {
  var viewport = document.getElementById("messages")
  if (!viewport) {
    return
  }
  viewport.scrollTop = viewport.scrollHeight
  viewport.removeAttribute("data-pending-scroll")
})()`

<MessageScroller>
  <MessageScrollerViewport id="messages" suppressHydrationWarning>
    <MessageScrollerContent>{/* transcript */}</MessageScrollerContent>
  </MessageScrollerViewport>
  <script dangerouslySetInnerHTML={{ __html: scrollToEndScript }} />
  <MessageScrollerButton />
</MessageScroller>
```

如果要在模型生成时显示 “thinking…” 指示器，请对文本应用 `shimmer` 工具类。不要自己编写自定义 keyframe 动画。请参见
[styling.md](./styling.md)。

---

## 逃生通道：滚动器钩子

对于这些部分未暴露的行为，请从钩子中读取状态，而不是重新实现滚动器：`useMessageScroller`、
`useMessageScrollerVisibility` 和 `useMessageScrollerScrollable`。它们来自自动安装的 `@shadcn/react` 依赖，因此无需额外安装。只有在组合方式无法表达你的需求时，才使用它们。
