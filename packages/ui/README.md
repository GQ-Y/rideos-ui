# @rideos-ai/ui

RideOS 企业级 React PC 组件库，提供后台壳层、页面布局、表单、数据展示、反馈、认证、权限、富文本和 AI 对话组件。

## 安装

```bash
npm install @rideos-ai/ui react react-dom @ant-design/icons
```

支持 React 18 和 React 19，包格式为 ESM，并随包提供 TypeScript 类型声明。

## 使用

```tsx
import "@rideos-ai/ui/styles.css";
import { Button, PageCard, PageHeader } from "@rideos-ai/ui";

export function Example() {
  return (
    <PageCard>
      <PageHeader title="车辆台账" />
      <Button variant="primary">新增车辆</Button>
    </PageCard>
  );
}
```

只需要 Design Token 时可以导入：

```ts
import "@rideos-ai/ui/tokens.css";
```

### 抽屉与弹窗

`Drawer` 和 `Modal` 用标题提供可读名称，打开时将焦点移入，关闭后回到触发控件。Tab 在当前弹层内循环，Escape 通过业务传入的 `onClose` 请求关闭。不可逆操作可用 `Modal` 的 `alert` 属性，并在取消按钮上设置 `data-modal-initial-focus`。

### 富文本编辑器

```tsx
import { useState } from "react";
import { RichTextEditor } from "@rideos-ai/ui";

export function ArticleEditor() {
  const [html, setHtml] = useState("<h2>运营公告</h2><p>请输入正文</p>");

  return (
    <RichTextEditor
      value={html}
      onChange={setHtml}
      maxCharacters={8000}
      onImageUpload={async (file) => uploadToObjectStorage(file)}
    />
  );
}
```

`RichTextEditor` 包含标题、基础格式、列表、任务列表、链接、图片、表格、对齐、颜色、高亮、代码块、撤销重做、全屏、字符统计和只读模式。未提供 `onImageUpload` 时，本地图片会转为 data URL；生产环境建议接入对象存储，并在服务端持久化 HTML 前执行白名单清洗。

## 2026-10-18 时间与表单控件修正

TimePicker 弹出面板后点击确认会提交当前选中时间；空值时面板初始为 00:00:00，关闭而不确认仍不写值。控件内层输入框移除重复聚焦描边，聚焦状态统一由外层控件展示。

管理端现用 `@rideos-ai/ui@0.4.0` 的 pnpm 补丁已同步该行为；组件源码修改不代表新包已经发布。本批未发布组件包、未运行自动化测试。

## 2026-10-18 日期弹层边缘避让

DatePicker / DateRangePicker 使用共用 `utils/calendarPosition.ts`，按面板实际尺寸和可视窗口自动翻转、水平避让并保留 8px 间距。短窗口限制面板高度并内部滚动；监听抽屉滚动、窗口和 VisualViewport 变化、触发器/面板尺寸变化。弹层继续挂载到 body，并位于抽屉之上。单日期和范围点选语义保持原样。

定向检查命令：`pnpm --filter @rideos-ai/ui exec vitest run src/components/__tests__/datepickers.test.tsx src/utils/__tests__/calendarPosition.test.tsx`，2 个文件共 12 项通过。管理端现有 0.4.0 PNPM 补丁已同步，未发布新包。

## License

Apache-2.0。商标权不随本许可证授予，详见随包分发的 `LICENSE` 和 `NOTICE`。
