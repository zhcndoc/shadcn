import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/styles/ui-sdk-nova/ui/tabs"

export function TabsDemo() {
  return (
    <Tabs defaultValue="overview" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="overview">概览</TabsTrigger>
        <TabsTrigger value="analytics">分析</TabsTrigger>
        <TabsTrigger value="reports">报告</TabsTrigger>
        <TabsTrigger value="settings">设置</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <div className="flex flex-col gap-4 rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10">
          <div className="flex flex-col gap-1 px-4">
            <div className="text-base font-medium">概览</div>
            <div className="text-muted-foreground">
              查看关键指标与近期项目动态，并跟踪所有进行中的项目。
            </div>
          </div>
          <div className="px-4 text-muted-foreground">
            你有 12 个进行中的项目和 3 个待处理任务。
          </div>
        </div>
      </TabsContent>
      <TabsContent value="analytics">
        <div className="flex flex-col gap-4 rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10">
          <div className="flex flex-col gap-1 px-4">
            <div className="text-base font-medium">分析</div>
            <div className="text-muted-foreground">
              跟踪性能与用户参与度指标，监测趋势，寻找增长机会。
            </div>
          </div>
          <div className="px-4 text-muted-foreground">
            页面浏览量较上月增长 25%。
          </div>
        </div>
      </TabsContent>
      <TabsContent value="reports">
        <div className="flex flex-col gap-4 rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10">
          <div className="flex flex-col gap-1 px-4">
            <div className="text-base font-medium">报告</div>
            <div className="text-muted-foreground">
              生成并下载详细报告，按多种格式导出数据以供分析。
            </div>
          </div>
          <div className="px-4 text-muted-foreground">
            已有 5 份报告可导出。
          </div>
        </div>
      </TabsContent>
      <TabsContent value="settings">
        <div className="flex flex-col gap-4 rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10">
          <div className="flex flex-col gap-1 px-4">
            <div className="text-base font-medium">设置</div>
            <div className="text-muted-foreground">
              管理账户偏好和选项，按需自定义使用体验。
            </div>
          </div>
          <div className="px-4 text-muted-foreground">
            配置通知、安全和主题。
          </div>
        </div>
      </TabsContent>
    </Tabs>
  )
}
