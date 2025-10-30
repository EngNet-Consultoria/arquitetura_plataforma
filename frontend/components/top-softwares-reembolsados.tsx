import { Progress } from "@/components/ui/progress"

export function TopSoftwaresReembolsados() {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-white">Sistema ERP Empresarial</p>
          <span className="text-sm text-gray-400">42%</span>
        </div>
        <Progress value={42} className="h-2 bg-gray-800" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-white">Dashboard Analytics Pro</p>
          <span className="text-sm text-gray-400">35%</span>
        </div>
        <Progress value={35} className="h-2 bg-gray-800" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-white">App Mobile E-commerce</p>
          <span className="text-sm text-gray-400">28%</span>
        </div>
        <Progress value={28} className="h-2 bg-gray-800" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-white">Business Intelligence Suite</p>
          <span className="text-sm text-gray-400">18%</span>
        </div>
        <Progress value={18} className="h-2 bg-gray-800" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-white">IDE Professional</p>
          <span className="text-sm text-gray-400">12%</span>
        </div>
        <Progress value={12} className="h-2 bg-gray-800" />
      </div>
    </div>
  )
}
