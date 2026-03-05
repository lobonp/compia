import { Layout } from "@/components/layout/Layout";
import { Target, Users, Award } from "lucide-react";

const stats = [
  { value: "50+", label: "Títulos publicados" },
  { value: "10k+", label: "Leitores atendidos" },
  { value: "15+", label: "Autores parceiros" },
  { value: "5", label: "Anos de atuação" },
];

const mission = [
  { icon: Target, title: "Foco em IA", desc: "Cobrimos IA, Machine Learning, Deep Learning, NLP, Visão Computacional, Blockchain e Cibersegurança." },
  { icon: Users, title: "Autores Nacionais", desc: "Valorizamos a produção acadêmica brasileira com autores de referência no cenário nacional." },
  { icon: Award, title: "Qualidade Editorial", desc: "Rigor técnico aliado à acessibilidade para diferentes níveis de conhecimento." },
];

const About = () => (
  <Layout>
    {/* Hero */}
    <section className="bg-muted/50 py-20">
      <div className="container max-w-3xl">
        <span className="mb-4 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-terracotta">
          SOBRE NÓS
        </span>
        <h1 className="mb-6 font-heading text-3xl font-bold text-foreground md:text-4xl">
          Publicando o futuro da{" "}
          <span className="text-terracotta">Inteligência Artificial</span>
        </h1>
        <p className="leading-relaxed text-muted-foreground">
          A COMPIA Editora é uma iniciativa voltada para a publicação e disseminação de conteúdos de alta qualidade na área de Inteligência Artificial. Nosso propósito é oferecer livros, revistas e materiais digitais que auxiliem tanto estudantes quanto profissionais a aprofundarem seus conhecimentos.
        </p>
      </div>
    </section>

    {/* Stats */}
    <section className="border-y border-border py-12">
      <div className="container">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="font-heading text-3xl font-bold text-terracotta">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Mission */}
    <section className="py-16">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 font-heading text-2xl font-bold text-foreground">Nossa Missão</h2>
            <p className="mb-4 leading-relaxed text-muted-foreground">
              A editora se destaca por unir rigor técnico com uma linguagem acessível, tornando-se uma ponte entre o mundo acadêmico e o mercado de trabalho.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              Além de publicar obras autorais e traduções de relevância internacional, a COMPIA promove a valorização de autores nacionais, incentivando a produção de conhecimento local e atualizado.
            </p>
          </div>
          <div className="flex flex-col gap-6">
            {mission.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-terracotta/10 text-terracotta">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  </Layout>
);

export default About;
