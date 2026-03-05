import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Truck, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/contexts/ProductContext";
import heroBanner from "@/assets/hero-banner.jpg";

const benefits = [
  { icon: BookOpen, title: "Conteúdo Especializado", desc: "Livros escritos por especialistas em IA" },
  { icon: Truck, title: "Envio Rápido", desc: "Correios e transportadoras para todo o Brasil" },
  { icon: CreditCard, title: "Pagamento Seguro", desc: "Cartão, PIX e boleto bancário" },
];

const Index = () => {
  const { products } = useProducts();
  const featured = products.slice(0, 3);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBanner} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 gradient-hero opacity-80" />
        </div>
        <div className="container relative z-10 flex min-h-[520px] flex-col items-start justify-center py-20">
          <span className="mb-4 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-terracotta">
            COMPIA EDITORA
          </span>
          <h1 className="mb-4 max-w-2xl font-heading text-4xl font-bold leading-tight text-primary-foreground md:text-5xl lg:text-6xl">
            Conhecimento em{" "}
            <span className="text-terracotta">Inteligência Artificial</span>
          </h1>
          <p className="mb-8 max-w-lg text-base leading-relaxed text-primary-foreground/70 md:text-lg">
            Livros, e-books e kits especializados para estudantes e profissionais que querem dominar a IA.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="gap-2 bg-terracotta text-terracotta-foreground hover:bg-terracotta/90">
              <Link to="/catalogo">
                Ver Catálogo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-primary-foreground/30 text-primary hover:bg-primary hover:text-primary-foreground">
              <Link to="/sobre">Conheça a Editora</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Benefits bar */}
      <section className="border-b border-border bg-card py-8">
        <div className="container">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-terracotta/10 text-terracotta">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">Destaques</h2>
              <p className="text-sm text-muted-foreground">Os mais vendidos e com melhor avaliação</p>
            </div>
            <Link to="/catalogo" className="flex items-center gap-1 text-sm font-medium text-terracotta hover:underline">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-terracotta py-16">
        <div className="container text-center">
          <h2 className="mb-4 font-heading text-2xl font-bold text-terracotta-foreground md:text-3xl">
            Pronto para expandir seu conhecimento?
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm text-terracotta-foreground/80">
            Explore nosso catálogo completo de livros sobre IA, Machine Learning, Blockchain e muito mais.
          </p>
          <Button asChild size="lg" className="gap-2 bg-card text-foreground hover:bg-card/90">
            <Link to="/catalogo">
              Explorar Catálogo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
