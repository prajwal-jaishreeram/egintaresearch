"use client";

import { PromptInputBox } from "@/components/ui/ai-prompt-box";

interface ResearchPromptProps {
  onSubmit?: (message: string, files?: File[]) => void;
}

export function ResearchPrompt({ onSubmit }: ResearchPromptProps) {
  const cleanMessage = (message: string) => {
    return message.replace(/^\[(search|think|sources):\s*/i, "").replace(/\]$/i, "");
  };

  return (
    <section className="prompt-zone" aria-label="Start research">
      <PromptInputBox
        placeholder="Ask Eginta what your market is saying across public sources..."
        onSend={(message, files) => {
          onSubmit?.(cleanMessage(message), files);
        }}
      />
    </section>
  );
}
