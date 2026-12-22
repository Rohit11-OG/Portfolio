import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Github, Linkedin, Mail, Phone } from "lucide-react";
import ContactForm from "./ContactForm";
import { profile } from "@/data/profile";

export default function ContactSection() {
  const socialLinks = [
    {
      icon: Github,
      label: "GitHub",
      href: profile.github,
      description: "Check out my repositories"
    },
    {
      icon: Linkedin,
      label: "LinkedIn",
      href: profile.linkedin,
      description: "Connect professionally"
    },
    {
      icon: Mail,
      label: "Email",
      href: `mailto:${profile.email}`,
      description: profile.email
    },
    {
      icon: Phone,
      label: "Phone",
      href: `tel:${profile.phone.replace(/\s/g, "")}`,
      description: profile.phone
    }
  ];


  return (
    <section id="contact" className="py-24 px-6 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 animate-wave">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Let's Connect
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto animate-slide-in-up stagger-1">
            I'm always Interested in New Opportunities, Collaborations, and Discussions about 
            Data Science, AI, and Technology. Let's build something amazing together!
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card className="hover-elevate magnetic-button transition-all duration-500 border-primary/20 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm hover:shadow-lg hover:shadow-primary/5 animate-slide-in-left stagger-2">
            <CardHeader className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 opacity-50"></div>
              <CardTitle className="text-2xl relative z-10 bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent animate-slide-in-up">Send a Message</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <ContactForm />
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-6">
            <Card className="magnetic-button transition-all duration-500 border-accent/20 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm hover:shadow-lg hover:shadow-accent/5 animate-slide-in-right stagger-2">
              <CardHeader className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-accent/5 to-primary/5 opacity-50"></div>
                <CardTitle className="text-2xl relative z-10 bg-gradient-to-r from-foreground to-accent bg-clip-text text-transparent animate-slide-in-up">Get in Touch</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 relative z-10">
                <div className="pt-6 border-t border-border animate-slide-in-up stagger-4">
                  <div className="space-y-3">
                    {socialLinks.map((social, index) => (
                      <a
                        key={index}
                        href={social.href}
                        className={`flex items-center space-x-3 hover-elevate p-3 rounded-lg transition-all duration-500 magnetic-button animate-slide-in-left stagger-${Math.min(index + 5, 10)} group relative overflow-hidden`}
                        data-testid={`link-social-${social.label.toLowerCase()}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-accent/10 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg"></div>
                        <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-lg flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform duration-300">
                          <social.icon className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <div className="relative z-10">
                          <p className="font-medium group-hover:text-accent transition-colors duration-300">{social.label}</p>
                          <p className="text-sm text-muted-foreground">{social.description}</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="magnetic-button transition-all duration-500 border-primary/20 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm hover:shadow-lg hover:shadow-primary/5 animate-slide-in-right stagger-6">
              <CardContent className="p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-50"></div>
                <h3 className="font-semibold mb-4 text-primary relative z-10 animate-slide-in-up">I'm interested in...</h3>
                <div className="flex flex-wrap gap-2 relative z-10">
                  {[
                    "Data Science Roles",
                    "AI/ML Projects",
                    "Research Collaboration",
                    "Internship Opportunities",
                    "Freelance Work",
                    
                    "Open Source",
                    "Networking"
                  ].map((interest, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary" 
                      className={`animate-bounce-in magnetic-button hover:bg-primary/20 hover:text-primary transition-all duration-300 stagger-${Math.min(index + 1, 10)}`}
                      data-testid={`badge-interest-${interest.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {interest}
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-4 relative z-10 animate-slide-in-up stagger-4">
                  Whether you have a project in mind, want to discuss technology trends, 
                  or explore collaboration opportunities, I'd love to hear from you!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}