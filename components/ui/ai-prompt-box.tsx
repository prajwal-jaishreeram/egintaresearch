"use client";

import React from "react";

type IconName =
  | "arrow-up"
  | "mic"
  | "paperclip"
  | "square"
  | "x";

interface PromptInputBoxProps {
  onSend?: (message: string, files?: File[]) => void;
  isLoading?: boolean;
  placeholder?: string;
  defaultValue?: string;
  className?: string;
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function Icon({ name, className }: { name: IconName; className?: string }) {
  const shared = {
    className: cn("ai-prompt-icon", className),
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true
  };

  if (name === "arrow-up") {
    return (
      <svg {...shared}>
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    );
  }

  if (name === "mic") {
    return (
      <svg {...shared}>
        <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z" />
        <path d="M19 11a7 7 0 0 1-14 0" />
        <path d="M12 18v3" />
      </svg>
    );
  }

  if (name === "paperclip") {
    return (
      <svg {...shared}>
        <path d="m21.4 11.6-8.7 8.7a6 6 0 0 1-8.5-8.5l9.7-9.7a4 4 0 0 1 5.7 5.7L9.8 17.6a2 2 0 0 1-2.8-2.8l8.7-8.7" />
      </svg>
    );
  }

  if (name === "square") {
    return (
      <svg {...shared} fill="currentColor" stroke="none">
        <rect x="7" y="7" width="10" height="10" rx="2" />
      </svg>
    );
  }

  return (
    <svg {...shared}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export const PromptInputBox = React.forwardRef<HTMLDivElement, PromptInputBoxProps>(
  (
    {
      onSend = () => {},
      isLoading = false,
      placeholder = "Ask me anything...",
      defaultValue = "",
      className
    },
    ref
  ) => {
    const [input, setInput] = React.useState(defaultValue);
    const [files, setFiles] = React.useState<File[]>([]);
    const [filePreview, setFilePreview] = React.useState<string | null>(null);
    const [isRecording, setIsRecording] = React.useState(false);
    const uploadInputRef = React.useRef<HTMLInputElement>(null);
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);

    const hasContent = input.trim().length > 0 || files.length > 0;

    React.useEffect(() => {
      if (!textareaRef.current) return;
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }, [input]);

    const submit = () => {
      if (!hasContent || isLoading) return;
      onSend(input, files);
      setInput("");
      setFiles([]);
      setFilePreview(null);
    };

    const processFile = (file: File) => {
      if (!file.type.startsWith("image/")) return;
      setFiles([file]);
      const reader = new FileReader();
      reader.onload = (event) => setFilePreview(String(event.target?.result || ""));
      reader.readAsDataURL(file);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const file = Array.from(event.dataTransfer.files).find((item) =>
        item.type.startsWith("image/")
      );
      if (file) processFile(file);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submit();
      }
    };

    const toggleRecording = () => {
      if (hasContent) {
        submit();
        return;
      }
      setIsRecording((current) => !current);
    };

    return (
      <div
        ref={ref}
        className={cn("ai-prompt-box", isRecording && "is-recording", className)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        {filePreview && (
          <div className="ai-prompt-preview">
            <button
              type="button"
              className="ai-prompt-preview-remove"
              aria-label="Remove attachment"
              onClick={() => {
                setFiles([]);
                setFilePreview(null);
              }}
            >
              <Icon name="x" />
            </button>
            <img src={filePreview} alt="Attachment preview" />
          </div>
        )}

        {isRecording ? (
          <div className="ai-prompt-recorder" aria-live="polite">
            <span />
            <strong>Recording voice note</strong>
            <em>Tap the control again to stop.</em>
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Research prompt"
            disabled={isLoading}
          />
        )}

        <div className="ai-prompt-actions">
          <div className="ai-prompt-tools">
            <button
              type="button"
              className="ai-tool-button icon-only"
              aria-label="Upload image"
              onClick={() => uploadInputRef.current?.click()}
              disabled={isLoading || isRecording}
            >
              <Icon name="paperclip" />
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) processFile(file);
                  event.currentTarget.value = "";
                }}
              />
            </button>
          </div>

          <button
            type="button"
            className={cn("ai-submit-button", hasContent && "has-content")}
            aria-label={hasContent ? "Send prompt" : isRecording ? "Stop recording" : "Voice input"}
            onClick={toggleRecording}
            disabled={isLoading && !hasContent}
          >
            <Icon name={isLoading ? "square" : hasContent ? "arrow-up" : "mic"} />
          </button>
        </div>
      </div>
    );
  }
);

PromptInputBox.displayName = "PromptInputBox";
