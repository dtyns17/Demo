# DATA STRUCTURES: THE LAST ALGORITHM

Web game học Cấu trúc dữ liệu và Giải thuật thông qua thao tác trực tiếp. Giao diện tiếng Việt, phong cách Dark Technology.

## Công nghệ

- React + TypeScript + Vite
- Zustand (dự kiến dùng cho tiến trình mở rộng)
- Framer Motion và Lucide (đã khai báo dependencies)
- Vitest cho unit test
- GitHub Actions cho CI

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
```

## Module đã có engine

- Stack: LIFO, push/pop/peek.
- Queue: FIFO, enqueue/dequeue/peek.
- Linked List: singly linked list với node và con trỏ next.
- Tree: Binary Search Tree và inorder traversal.
- Graph: BFS với queue.
- Hash Table: hash index và collision handling bằng chaining.
- Sorting & Searching: Bubble Sort và Binary Search.

## Trạng thái phát triển

Bản đầu tiên tập trung vào nền tảng gameplay và các engine cốt lõi. Một số màn đang dùng nhiệm vụ mẫu để kiểm tra engine; chưa có level map đầy đủ, boss, animation từng bước, tài khoản cloud hoặc bảng xếp hạng. Xem [roadmap](docs/ROADMAP.md) và [kiến trúc](docs/ARCHITECTURE.md).

Chưa công bố demo production cho tới khi hoàn tất kiểm thử và triển khai.
