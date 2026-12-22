import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { profile } from "@/data/profile";
import { buildMailto } from "@/lib/mailto";

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [opened, setOpened] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // The typed text stays in the form, in case no email app opens.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = buildMailto(profile.email, formData);
    setOpened(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="animate-slide-in-left stagger-1">
          <label htmlFor="name" className="text-sm font-medium mb-2 block text-primary">
            Your Name
          </label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter your name"
            required
            className="magnetic-button transition-all duration-300 border-primary/20 focus:border-primary hover:border-primary/40"
            data-testid="input-name"
          />
        </div>
        <div className="animate-slide-in-right stagger-1">
          <label htmlFor="email" className="text-sm font-medium mb-2 block text-primary">
            Email Address
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email"
            required
            className="magnetic-button transition-all duration-300 border-primary/20 focus:border-primary hover:border-primary/40"
            data-testid="input-email"
          />
        </div>
      </div>
      <div className="animate-slide-in-up stagger-2">
        <label htmlFor="subject" className="text-sm font-medium mb-2 block text-primary">
          Subject
        </label>
        <Input
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleInputChange}
          placeholder="What's this about?"
          required
          className="magnetic-button transition-all duration-300 border-primary/20 focus:border-primary hover:border-primary/40"
          data-testid="input-subject"
        />
      </div>
      <div className="animate-slide-in-up stagger-3">
        <label htmlFor="message" className="text-sm font-medium mb-2 block text-primary">
          Message
        </label>
        <Textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleInputChange}
          placeholder="Tell me about your project or opportunity..."
          rows={6}
          required
          className="magnetic-button transition-all duration-300 border-primary/20 focus:border-primary hover:border-primary/40"
          data-testid="textarea-message"
        />
      </div>
      <Button 
        type="submit" 
        size="lg" 
        className="w-full magnetic-button button-ripple bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all duration-500 shadow-lg hover:shadow-xl animate-glow animate-slide-in-up stagger-4" 
        data-testid="button-send-message"
      >
        <Send className="h-4 w-4 mr-2 animate-pulse" />
        Send Message
      </Button>
      {opened && (
        <p role="status" className="text-sm text-muted-foreground">
          Your email app should open with this message. If it doesn't, write to{" "}
          <a href={`mailto:${profile.email}`} className="text-primary underline">
            {profile.email}
          </a>
          .
        </p>
      )}
    </form>
  );
}
