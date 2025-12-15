import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus, MessageSquare, Sparkles } from "lucide-react";

interface AppSidebarProps {
  onNewChat: () => void;
  onOpenSettings: () => void;
  hasMessages: boolean;
  firstMessagePreview?: string;
}

export function AppSidebar({ 
  onNewChat, 
  hasMessages, 
  firstMessagePreview 
}: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Button 
          onClick={onNewChat} 
          className="w-full gap-2"
          variant="outline"
          data-testid="button-new-chat"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {hasMessages && (
                <SidebarMenuItem>
                  <SidebarMenuButton className="w-full" data-testid="sidebar-current-chat">
                    <MessageSquare className="h-4 w-4" />
                    <span className="truncate">
                      {firstMessagePreview ? `${firstMessagePreview.substring(0, 25)}...` : "Current Chat"}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full cursor-default">
              <Sparkles className="h-4 w-4" />
              <span>Powered by Puter</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
