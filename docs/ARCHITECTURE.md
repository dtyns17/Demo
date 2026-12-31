# Kiến trúc

- `src/engine`: implementation độc lập của Stack, Queue, Linked List bằng node pointers, BST, BFS, Hash Table, Bubble Sort và Binary Search.
- `src/data`: metadata các module.
- `src/App.tsx`: dashboard, lựa chọn module và workspace tương tác.
- `src/styles.css`: giao diện dark-tech responsive.

Luồng chơi: chọn module → thao tác với dữ liệu → gọi engine → đối chiếu mục tiêu → phản hồi. Bản hiện tại frontend-only; cloud account và đồng bộ tiến trình cần backend ở giai đoạn sau.