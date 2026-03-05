import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/contexts/ProductContext";
import { Badge } from "@/components/ui/badge";

const Catalog = () => {
  const { products, categories } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const catFilter = searchParams.get("cat") || "";
  const typeFilter = searchParams.get("type") || "";
  const query = searchParams.get("q") || "";
  const [localQuery, setLocalQuery] = useState(query);

  const filtered = useMemo(() => {
    let result = products;
    if (catFilter) result = result.filter((p) => p.category === catFilter);
    if (typeFilter) result = result.filter((p) => p.type === typeFilter);
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [catFilter, typeFilter, query]);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (next.get(key) === value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (localQuery.trim()) {
      next.set("q", localQuery.trim());
    } else {
      next.delete("q");
    }
    setSearchParams(next);
  };

  const typeOptions = [
    { value: "", label: "Todos" },
    { value: "physical", label: "Físico" },
    { value: "ebook", label: "E-book" },
    { value: "kit", label: "Kit" },
  ];

  return (
    <Layout>
      <div className="container py-10">
        <h1 className="mb-2 font-heading text-3xl font-bold text-foreground">Catálogo</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Explore nossa coleção de livros sobre Inteligência Artificial e tecnologia.
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por título ou autor..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              className="h-12 w-full rounded-lg border border-border bg-card pl-11 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
          </div>
        </form>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar filters */}
          <aside className="w-full shrink-0 lg:w-56">
            <div className="mb-6">
              <h3 className="mb-3 font-heading text-sm font-bold text-foreground">Formato</h3>
              <div className="flex flex-wrap gap-2">
                {typeOptions.map((t) => {
                  const isActive = t.value === "" ? !typeFilter : typeFilter === t.value;
                  return (
                    <button
                      key={t.value}
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        if (t.value === "") {
                          next.delete("type");
                        } else if (typeFilter === t.value) {
                          next.delete("type");
                        } else {
                          next.set("type", t.value);
                        }
                        setSearchParams(next);
                      }}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-terracotta text-terracotta-foreground"
                          : "border border-border bg-card text-foreground hover:bg-muted"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-heading text-sm font-bold text-foreground">Categoria</h3>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete("cat");
                    setSearchParams(next);
                  }}
                  className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    !catFilter
                      ? "font-semibold text-terracotta"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Todas
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setFilter("cat", c.slug)}
                    className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      catFilter === c.slug
                        ? "font-semibold text-terracotta"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  onClick={() => setFilter("cat", "sem-categoria")}
                  className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    catFilter === "sem-categoria"
                      ? "font-semibold text-terracotta"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Sem categoria
                </button>
              </div>
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1">
            {filtered.length === 0 ? (
              <div className="py-20 text-center text-muted-foreground">
                <p className="text-lg">Nenhum produto encontrado.</p>
                <p className="text-sm">Tente outros filtros ou termos de busca.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Catalog;
