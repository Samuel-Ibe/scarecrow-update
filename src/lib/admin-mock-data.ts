
import type { User } from './types';

// This extends the User type to include some fields that might not be on the base type
export type MockUser = User & {
    lastLogin: string;
    farmName: string;
    nodes: number;
}

export const mockUsers: MockUser[] = [
    {
        uid: "admin123",
        name: "Admin User",
        email: "admin@sentinel.com",
        role: "admin",
        lastLogin: "2025-06-25T11:45:00.000Z",
        farmName: "N/A",
        nodes: 0,
    },
    {
        uid: "userSamIbe",
        name: "Samuel Ibe",
        email: "samuelibe200@gmail.com",
        role: "farmer",
        lastLogin: "2025-06-26T09:00:00.000Z",
        farmName: "Ibe Family Fields",
        nodes: 6,
        farmId: "farm_sam_ibe"
    },
    {
        uid: "user456",
        name: "Jane Farmer",
        email: "jane.farmer@gmail.com",
        role: "farmer",
        lastLogin: "2025-06-25T10:30:00.000Z",
        farmName: "Green Valley Farms",
        nodes: 8,
    },
    {
        uid: "user789",
        name: "John Appleseed",
        email: "john.a@outlook.com",
        role: "farmer",
        lastLogin: "2025-06-24T18:00:00.000Z",
        farmName: "Sunny Side Acres",
        nodes: 12,
    },
    {
        uid: "user101",
        name: "Peter Williams",
        email: "peter.w@gmail.com",
        role: "farmer",
        lastLogin: "2025-06-25T08:15:00.000Z",
        farmName: "Willow Creek",
        nodes: 5,
    }
]
