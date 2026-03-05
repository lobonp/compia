import { BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-border bg-primary text-primary-foreground">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="mb-3 flex items-center gap-2 font-heading text-xl font-bold">
              <BookOpen className="h-6 w-6 text-accent" />
              COMPIA Editora
            </Link>
            <p className="text-sm leading-relaxed opacity-80">
              Publicação e disseminação de conteúdos de alta qualidade na área de Inteligência Artificial.
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wider opacity-60">Navegação</h4>
            <nav className="flex flex-col gap-2 text-sm opacity-80">
              <Link to="/catalogo" className="transition-opacity hover:opacity-100">Catálogo</Link>
              <Link to="/catalogo?type=ebook" className="transition-opacity hover:opacity-100">E-books</Link>
              <Link to="/sobre" className="transition-opacity hover:opacity-100">Sobre a Editora</Link>
            </nav>
          </div>
          <div>
            <h4 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wider opacity-60">Contato</h4>
            <div className="flex flex-col gap-2 text-sm opacity-80">
              <span>contato@compia.com.br</span>
              <span>(11) 9999-9999</span>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-primary-foreground/20 pt-6 text-center text-xs opacity-50">
          © {new Date().getFullYear()} COMPIA Editora. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
