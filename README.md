# DATA STRUCTURES: THE LAST ALGORITHM

Web game giáo dục bằng tiếng Việt, nơi người chơi khôi phục hệ thống số bằng thao tác trực tiếp trên cấu trúc dữ liệu và giải thuật.

## Công nghệ

- React 19, TypeScript, Vite
- Framer Motion cho chuyển động giao diện và trực quan hóa node
- Lucide React cho icon
- Vitest cho unit test
- Playwright cho browser E2E và responsive smoke tests
- GitHub Actions cho CI
- localStorage cho lưu tiến trình trên thiết bị

## Chạy local

Yêu cầu Node.js 20+.

```bash
npm install
npm run dev
```

## Kiểm thử và build

```bash
npm test
npm run build
npm run test:e2e
```

## Gameplay hiện có

- 4 zone, 24 nhiệm vụ tăng dần, có boss challenge.
- Stack: PUSH, POP, PEEK theo LIFO; Queue: ENQUEUE, DEQUEUE, PEEK theo FIFO.
- Singly/Doubly Linked List: insert, remove, reverse và duyệt hai chiều.
- BST: insert, tìm kiếm, min/max và preorder/inorder/postorder.
- Graph: BFS, DFS, shortest path.
- Hash Table: hash index, collision chaining, insert/delete.
- Sorting: Bubble, Selection, Insertion, Merge Sort.
- Searching: Linear Search và Binary Search.
- Hệ thống điểm XP, 1–3 sao, mở khóa tuần tự và lưu tiến trình local.
- Dashboard, Gameplay, Learning Center, Profile, Settings.
- Giải thích kiến thức, Big O thời gian/bộ nhớ và ứng dụng thực tế sau nhiệm vụ.

## Cấu trúc thư mục

- `src/engine`: implementation cấu trúc dữ liệu và thuật toán thuần TypeScript.
- `src/data`: metadata module và 24 level.
- `src/game`: lưu trữ và tính điểm tiến trình.
- `src/components`: component trực quan hóa.
- `src/App.tsx`: điều phối màn hình và gameplay.
- `tests`: unit tests cho engine và tiến trình.

## Deploy lên Vercel

Repository đã có `vercel.json`. Import repository trên Vercel, chọn branch `feature/dsa-game-foundation` để preview hoặc `main` sau khi merge; Vercel tự chạy `npm run build` và publish thư mục `dist`. Chưa có URL production được xác minh.

## Giới hạn đã biết

- Tiến trình lưu trong localStorage, chưa có đăng nhập hoặc đồng bộ đa thiết bị.
- Âm thanh, leaderboard online và cloud profile chưa được tích hợp.
- Game hiện dùng bộ dữ liệu nhiệm vụ được định nghĩa sẵn; các màn chơi đều chạy logic engine thực, không dùng animation giả thay cho thao tác.
- Cần tiếp tục kiểm thử thủ công trên trình duyệt và thiết bị di động trước khi phát hành.

## Trạng thái

Đang phát triển trên nhánh `feature/dsa-game-foundation`. Chưa tuyên bố deploy production cho tới khi build, kiểm thử và xác minh host công khai.
