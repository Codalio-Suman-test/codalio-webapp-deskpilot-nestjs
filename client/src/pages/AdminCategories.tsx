import { AlertCircle, Edit3, PlusCircle, Tags, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { useModelDelete, useModelIndex, useModelStore, useModelUpdate } from "@rhino-dev/rhino-react";
import type { Categories, Tickets } from "../rhino";
import { formatMutationError } from "../lib/api";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Textarea } from "../components/ui/textarea";

export default function AdminCategories() {
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [defaultPriority, setDefaultPriority] = useState("medium");
  const [defaultPriorityBySlug, setDefaultPriorityBySlug] = useState<Record<string, string>>({});
  const [editingCategory, setEditingCategory] = useState<Categories | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: categoriesRes, isLoading, refetch } = useModelIndex<Categories>("categories", {
    sort: "id",
    perPage: 50,
  });
  const { data: ticketsRes } = useModelIndex<Tickets>("tickets", { perPage: 100 });

  const createCategory = useModelStore<Categories>("categories");
  const updateCategory = useModelUpdate<Categories>("categories");
  const deleteCategory = useModelDelete<Categories>("categories");

  const categories = categoriesRes?.data ?? [];
  const tickets = ticketsRes?.data ?? [];

  const handleToggleActive = (cat: Categories) => {
    setErrorMsg(null);
    updateCategory.mutate(
      {
        id: Number(cat.id),
        data: { is_active: !cat.is_active },
      },
      {
        onSuccess: () => refetch(),
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleDelete = (catId: string | number) => {
    setErrorMsg(null);
    deleteCategory.mutate(catId, {
      onSuccess: () => refetch(),
      onError: (err) => setErrorMsg(formatMutationError(err).summary),
    });
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedName = newName.trim();
    const derivedSlug =
      newSlug.trim() ||
      trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const duplicate = categories.some(
      (c) =>
        String(c.name || "").trim().toLowerCase() === trimmedName.toLowerCase() ||
        String(c.slug || "").trim().toLowerCase() === derivedSlug.toLowerCase(),
    );
    if (duplicate) {
      setErrorMsg("Category name and slug must be unique.");
      return;
    }

    createCategory.mutate(
      {
        name: trimmedName,
        slug: derivedSlug,
        description: newDescription.trim() || null,
        is_active: true,
      },
      {
        onSuccess: () => {
          setDefaultPriorityBySlug((prev) => ({
            ...prev,
            [derivedSlug]: defaultPriority,
          }));
          setNewName("");
          setNewSlug("");
          setNewDescription("");
          setDefaultPriority("medium");
          setModalOpen(false);
          refetch();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  const handleOpenEdit = (cat: Categories) => {
    setErrorMsg(null);
    setEditingCategory(cat);
    setEditName(String(cat.name || ""));
    setEditSlug(String(cat.slug || ""));
    setEditDescription(String(cat.description || ""));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setErrorMsg(null);
    updateCategory.mutate(
      {
        id: Number(editingCategory.id),
        data: {
          name: editName.trim(),
          slug: editSlug.trim(),
          description: editDescription.trim() || null,
        },
      },
      {
        onSuccess: () => {
          setEditingCategory(null);
          refetch();
        },
        onError: (err) => setErrorMsg(formatMutationError(err).summary),
      },
    );
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:gap-8 w-full min-w-0">
        <section className="space-y-4 w-full">
          <Card className="rounded-xl border border-border bg-card">
            <CardHeader className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Tags className="h-5 w-5 text-indigo-500" />
                  <span>Classification Taxonomy &amp; AI Routing Categories</span>
                </CardTitle>
                <CardDescription className="text-xs mt-1">
                  Configure taxonomy categories and classification descriptions for support ticket triage
                </CardDescription>
              </div>

              <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    data-testid="add-category-button"
                    className="h-9 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Add Category</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-base">Create Taxonomy Category</DialogTitle>
                    <DialogDescription className="text-xs">
                      New categories become immediately available in PostgreSQL.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddCategory} className="space-y-3 pt-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Category Name *</Label>
                      <Input
                        placeholder="e.g., Data Residency & GDPR"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="h-9 text-xs"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Slug</Label>
                      <Input
                        placeholder="e.g., data-residency-gdpr"
                        value={newSlug}
                        onChange={(e) => setNewSlug(e.target.value)}
                        className="h-9 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Description</Label>
                      <Textarea
                        rows={3}
                        placeholder="Category routing description..."
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Default Priority</Label>
                      <Select value={defaultPriority} onValueChange={setDefaultPriority}>
                        <SelectTrigger className="h-9 text-xs" data-testid="category-default-priority-trigger">
                          <SelectValue placeholder="Default Priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter>
                      <Button type="submit" size="sm" disabled={createCategory.isPending} className="text-xs">
                        {createCategory.isPending ? "Saving..." : "Save Category"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              {editingCategory && (
                <Dialog open={Boolean(editingCategory)} onOpenChange={(open) => !open && setEditingCategory(null)}>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-base">Edit Category Metadata</DialogTitle>
                      <DialogDescription className="text-xs">
                        Update category name, slug, or routing description.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveEdit} className="space-y-3 pt-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Category Name *</Label>
                        <Input
                          data-testid="edit-category-name-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-9 text-xs"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Slug *</Label>
                        <Input
                          data-testid="edit-category-slug-input"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          className="h-9 text-xs font-mono"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Description</Label>
                        <Textarea
                          data-testid="edit-category-description-input"
                          rows={3}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="text-xs"
                        />
                      </div>
                      <DialogFooter>
                        <Button
                          type="submit"
                          size="sm"
                          data-testid="save-category-edit-button"
                          disabled={updateCategory.isPending}
                          className="text-xs"
                        >
                          {updateCategory.isPending ? "Updating..." : "Update Category"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </CardHeader>

            <CardContent className="p-0">
              {errorMsg && (
                <div className="p-4">
                  <Alert className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
                  </Alert>
                </div>
              )}

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="text-xs">Category Name</TableHead>
                      <TableHead className="text-xs">Slug</TableHead>
                      <TableHead className="text-xs">Description</TableHead>
                      <TableHead className="text-xs">Ticket Count</TableHead>
                      <TableHead className="text-right text-xs">Active / Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-xs text-muted-foreground font-mono">
                          Loading categories...
                        </TableCell>
                      </TableRow>
                    ) : (
                      categories.map((cat) => {
                        const count = tickets.filter((t) => Number(t.category_id) === Number(cat.id)).length;
                        return (
                          <TableRow key={String(cat.id)}>
                            <TableCell className="font-semibold text-xs sm:text-sm text-foreground">
                              {String(cat.name)}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                <Badge variant="outline" className="font-mono text-[11px] bg-indigo-500/5 border-indigo-500/20">
                                  {String(cat.slug)}
                                </Badge>
                                <Badge variant="secondary" className="font-mono text-[11px]">
                                  Default: {defaultPriorityBySlug[String(cat.slug)] || "medium"}
                                </Badge>
                                <Badge variant="outline" className="font-mono text-[11px]">
                                  {cat.is_active ? "Active" : "Archived"}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">
                              {String(cat.description || "—")}
                            </TableCell>
                            <TableCell className="font-mono text-xs">{count}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  data-testid={`edit-category-${cat.id}`}
                                  onClick={() => handleOpenEdit(cat)}
                                  className="h-7 w-7"
                                  title="Edit category"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </Button>
                                <Switch
                                  data-testid={`toggle-category-${cat.id}`}
                                  checked={Boolean(cat.is_active)}
                                  onCheckedChange={() => handleToggleActive(cat)}
                                />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDelete(Number(cat.id))}
                                  className="h-7 w-7 text-rose-500 hover:text-rose-600"
                                  title="Delete category"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
