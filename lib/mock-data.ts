export interface Owner {
  id: string
  phoneNumber: string
  firstName: string
  lastName: string
  company?: string
  createdAt: string
  updatedAt: string
}

export interface Transaction {
  id: string
  orderNumber: string
  phoneNumber: string
  userEmail: string
  amount: number
  status: "completed" | "pending" | "failed"
  paymentMethod: "card" | "sms"
  createdAt: string
  completedAt?: string
}

export const mockOwners: Owner[] = [
  {
    id: "1",
    phoneNumber: "+1 (555) 123-4567",
    firstName: "John",
    lastName: "Doe",
    company: "Tech Corp",
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T10:30:00Z",
  },
  {
    id: "2",
    phoneNumber: "+421 905 123 456",
    firstName: "Peter",
    lastName: "Novák",
    company: "Slovak Ltd",
    createdAt: "2024-01-16T14:20:00Z",
    updatedAt: "2024-01-16T14:20:00Z",
  },
  {
    id: "3",
    phoneNumber: "+1 (555) 987-6543",
    firstName: "Jane",
    lastName: "Smith",
    createdAt: "2024-01-17T09:15:00Z",
    updatedAt: "2024-01-17T09:15:00Z",
  },
]

export const mockTransactions: Transaction[] = [
  {
    id: "1",
    orderNumber: "ORD-12345678",
    phoneNumber: "+1 (555) 123-4567",
    userEmail: "user@example.com",
    amount: 4.9,
    status: "completed",
    paymentMethod: "card",
    createdAt: "2024-01-15T10:30:00Z",
    completedAt: "2024-01-15T10:31:00Z",
  },
  {
    id: "2",
    orderNumber: "ORD-87654321",
    phoneNumber: "+421 905 123 456",
    userEmail: "test@test.sk",
    amount: 4.9,
    status: "pending",
    paymentMethod: "sms",
    createdAt: "2024-01-16T14:20:00Z",
  },
  {
    id: "3",
    orderNumber: "ORD-11223344",
    phoneNumber: "+1 (555) 987-6543",
    userEmail: "customer@email.com",
    amount: 4.9,
    status: "failed",
    paymentMethod: "card",
    createdAt: "2024-01-17T09:15:00Z",
  },
]