import { useState } from "react";
import { Category } from "@/lib/types";
import { useProducts } from "@/contexts/ProductContext";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, Plus } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CategoryManager({ open, onOpenChange }: Props) {
  const { categories, addCategory, updateCategory, deleteCategory, products } = useProducts();
  const [editing, setEditing] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setIsNew(false);
  };

  const openNew = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setIsNew(true);
  };

  const handleSave = () => {
    if (!name.trim() || !slug.trim()) return;
    if (isNew) {
      addCategory({ id: crypto.randomUUID(), name: name.trim(), slug: slug.trim(), icon: "Layers" });
    } else if (editing) {
      updateCategory({ ...editing, name: name.trim(), slug: slug.trim() });
    }
    setEditing(null);
    setIsNew(false);
  };

  const cancelEdit = () => {
    setEditing(null);
    setIsNew(false);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteCategory(deleteId);
      setDeleteId(null);
    }
  };

  const deleteTarget = categories.find((c) => c.id === deleteId);
  const productsInCategory = deleteTarget ? products.filter((p) => p.category === deleteTarget.slug).length : 0;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Gerenciar Categorias</DialogTitle>
          </DialogHeader>

          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
                {editing?.id === cat.id ? (
                  <div className="flex flex-1 gap-2 items-end">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs">Nome</Label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} className="h-9" />
                    </div>
                    <div className="w-32 space-y-1">
                      <Label className="text-xs">Slug</Label>
                      <Input value={slug} onChange={(e) => setSlug(e.target.value)} className="h-9" />
                    </div>
                    <Button size="sm" onClick={handleSave}>Salvar</Button>
                    <Button size="sm" variant="ghost" onClick={cancelEdit}>Cancelar</Button>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-sm font-medium">{cat.name}</p>
                      <p className="text-xs text-muted-foreground">{cat.slug}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(cat)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(cat.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {isNew ? (
            <div className="flex gap-2 items-end rounded-lg border border-dashed border-border p-3">
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Nome</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Robótica" className="h-9" />
              </div>
              <div className="w-32 space-y-1">
                <Label className="text-xs">Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Ex: robotica" className="h-9" />
              </div>
              <Button size="sm" onClick={handleSave}>Adicionar</Button>
              <Button size="sm" variant="ghost" onClick={cancelEdit}>Cancelar</Button>
            </div>
          ) : (
            <Button variant="outline" className="w-full gap-2" onClick={openNew}>
              <Plus className="h-4 w-4" /> Nova Categoria
            </Button>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir categoria</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>"{deleteTarget?.name}"</strong>?
              {productsInCategory > 0 && (
                <span className="block mt-1 text-destructive">
                  Atenção: {productsInCategory} produto(s) usam esta categoria.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
