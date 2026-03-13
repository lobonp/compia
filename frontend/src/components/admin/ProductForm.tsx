import { useState, useRef, useEffect } from "react";
import { Product, ProductType } from "@/lib/types";
import { useProducts } from "@/contexts/ProductContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ImagePlus, X } from "lucide-react";

interface ProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSave: (product: Product) => void;
}

const emptyProduct: Omit<Product, "id"> = {
  title: "",
  author: "",
  description: "",
  price: 0,
  oldPrice: undefined,
  image: "",
  type: "physical",
  category: "",
  tags: [],
  stock: undefined,
  rating: 0,
  pages: undefined,
  isbn: "",
};

export function ProductForm({ open, onOpenChange, product, onSave }: ProductFormProps) {
  const { categories } = useProducts();
  const isEditing = !!product;
  const [form, setForm] = useState<Omit<Product, "id">>({ ...emptyProduct });
  const [tagsInput, setTagsInput] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (product) {
        setForm({ ...product });
        setTagsInput(product.tags.join(", "));
        setImagePreview(product.image || "");
      } else {
        setForm({ ...emptyProduct });
        setTagsInput("");
        setImagePreview("");
      }
    }
  }, [open, product]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setForm((f) => ({ ...f, image: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const id = product?.id || crypto.randomUUID();
    onSave({ ...form, id, tags });
    onOpenChange(false);
  };

  const set = <K extends keyof Omit<Product, "id">>(key: K, value: Omit<Product, "id">[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">
            {isEditing ? "Editar Produto" : "Novo Produto"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Image upload */}
          <div>
            <Label className="mb-2 block">Imagem do produto</Label>
            <div
              className="relative flex h-48 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted transition-colors hover:border-secondary"
              onClick={() => fileRef.current?.click()}
            >
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    className="absolute right-2 top-2 rounded-full bg-background/80 p-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImagePreview("");
                      set("image", "");
                    }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <ImagePlus className="h-8 w-8" />
                  <span className="text-sm">Clique para anexar uma imagem</span>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="title">Título *</Label>
              <Input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="author">Autor *</Label>
              <Input id="author" value={form.author} onChange={(e) => set("author", e.target.value)} required />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Descrição *</Label>
            <Textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="type">Tipo *</Label>
              <Select value={form.type} onValueChange={(v) => {
                setForm(f => ({
                  ...f,
                  type: v as ProductType,
                  stock: v === "ebook" ? undefined : f.stock
                }));
              }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="physical">Livro Físico</SelectItem>
                  <SelectItem value="ebook">E-book</SelectItem>
                  <SelectItem value="kit">Kit Completo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="category">Categoria *</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="stock">Estoque</Label>
              <Input
                id="stock"
                type="number"
                min={0}
                value={form.stock ?? ""}
                onChange={(e) => set("stock", e.target.value ? Number(e.target.value) : undefined)}
                placeholder={form.type === "ebook" ? "N/A" : "0"}
                disabled={form.type === "ebook"}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="price">Preço (R$) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min={0}
                value={form.price || ""}
                onChange={(e) => set("price", Number(e.target.value))}
                required
              />
            </div>
            <div>
              <Label htmlFor="pages">Páginas</Label>
              <Input
                id="pages"
                type="number"
                min={0}
                value={form.pages ?? ""}
                onChange={(e) => set("pages", e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="isbn">ISBN (13 dígitos)</Label>
              <Input id="isbn" value={form.isbn || ""} maxLength={13} onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 13);
                set("isbn", val);
              }} placeholder="9786500010010" />
            </div>
            <div>
              <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
              <Input
                id="tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="IA, Machine Learning, Python"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {isEditing ? "Salvar Alterações" : "Criar Produto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}