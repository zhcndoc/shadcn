import { Button } from "@/styles/ui-sdk-nova/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/styles/ui-sdk-nova/ui/dialog"

export function DialogDemo() {
  return (
    <Dialog>
      <form>
        <DialogTrigger render={<Button variant="outline" />}>
          打开对话框
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>编辑个人资料</DialogTitle>
            <DialogDescription>
              在这里修改个人资料，完成后点击保存。
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-medium">
              姓名
              <input
                name="name"
                defaultValue="Pedro Duarte"
                className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              用户名
              <input
                name="username"
                defaultValue="@peduarte"
                className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              取消
            </DialogClose>
            <Button type="submit">保存更改</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  )
}
