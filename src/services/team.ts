import type { TeamMember } from "@/types";

export const teamService = {
  async getAll(): Promise<TeamMember[]> {
    const response = await fetch("/api/team");
    if (!response.ok) {
      throw new Error("Failed to fetch team members");
    }
    return response.json();
  },

  async getById(id: string): Promise<any> {
    const response = await fetch(`/api/team/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch team member ${id}`);
    }
    return response.json();
  },

  async invite(email: string, role: string): Promise<TeamMember> {
    const response = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role })
    });
    if (!response.ok) {
      throw new Error("Failed to invite team member");
    }
    return response.json();
  },

  async update(id: string, data: { role?: string; availability?: string; isActive?: boolean }): Promise<any> {
    const response = await fetch(`/api/team/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`Failed to update team member ${id}`);
    }
    return response.json();
  }
};
