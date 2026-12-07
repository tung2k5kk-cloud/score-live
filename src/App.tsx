import { MainLayout } from '@/components/layout/MainLayout'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function App() {
  return (
    <MainLayout>
      <Card>
        <CardHeader>
          <CardTitle>ScoreLive</CardTitle>
          <CardDescription>
            Khung giao diện cơ bản đã sẵn sàng. Chưa tích hợp logic xác thực.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Nội dung tỷ số trận đấu và các trang xác thực sẽ được bổ sung ở các bước tiếp theo.
        </CardContent>
      </Card>
    </MainLayout>
  )
}

export default App
