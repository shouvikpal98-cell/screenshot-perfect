import { useQuery } from "@tanstack/react-query";
import { ManageAccountButton, SignInButton, SignOutButton } from "@lovable.dev/lovable-auth-js";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { adminQuery } from "@/components/admin/data";
import { CategoriesTab, PoliciesTab, SettingsTab } from "@/components/admin/other-tabs";
import { ProductsTab } from "@/components/admin/products-tab";
import { BrandMark } from "@/components/site/icons";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";

const searchSchema = z.object({
  error: z.string().optional(),
  error_description: z.string().optional(),
});

export const Route = createFileRoute("/admin")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [{ title: "Store admin" }, { name: "description", content: "Manage products, categories, brand details and policies." }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPage,
});

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream font-sans">
      <header className="border-b border-border bg-ivory">
        <div className="container-page grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark className="size-6 shrink-0 text-forest" />
            <p className="truncate font-display text-2xl text-forest">Store admin</p>
            <Link to="/" className="hidden items-center gap-1 text-xs font-semibold text-olive hover:text-amber sm:inline-flex">
              View website <ExternalLink className="size-3" />
            </Link>
          </div>
          {right}
        </div>
      </header>
      <main className="container-page py-8 lg:py-10">{children}</main>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-md rounded-md border border-border bg-ivory p-8 text-center shadow-soft">{children}</div>;
}

function AdminPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const { data: session } = lovable.auth.useSession();
  const [authError, setAuthError] = useState<string | null>(null);
  const userId = session?.user.id;

  const role = useQuery({
    queryKey: ["admin-role", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: userId ?? "", _role: "admin" });
      if (error) throw new Error(error.message);
      return Boolean(data);
    },
  });
  const admin = useQuery({ ...adminQuery, enabled: role.data === true });

  if (!session) {
    return (
      <Shell>
        <Centered>
          <h1 className="text-4xl text-forest">Sign in to manage the store</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Only store administrators can add or change products, prices, brand details and policies.</p>
          {search.error && (
            <p role="alert" className="mt-5 rounded-sm bg-secondary px-4 py-3 text-sm text-foreground">
              Sign-in did not complete.{search.error_description ? ` ${search.error_description}` : ""} Please try again.
            </p>
          )}
          {authError && (
            <p role="alert" className="mt-5 rounded-sm bg-secondary px-4 py-3 text-sm text-foreground">
              {authError}
            </p>
          )}
          <div className="mt-6">
            <SignInButton
              client={lovable.auth}
              callbackURL="/admin"
              errorCallbackURL="/admin"
              locale="en"
              onSignedIn={() => {
                void router.invalidate();
              }}
              onError={(error) => setAuthError(error.message)}
            >
              <Button size="lg">
                Sign in
              </Button>
            </SignInButton>
          </div>
          <Link to="/" className="mt-6 inline-block text-xs font-semibold text-olive underline underline-offset-4">
            Back to the website
          </Link>
        </Centered>
      </Shell>
    );
  }

  const account = (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-[14rem] truncate text-xs text-muted-foreground md:inline">{session.user.name ?? session.user.email ?? "Signed in"}</span>
      <ManageAccountButton client={lovable.auth} onError={(error) => setAuthError(error.message)}>
        <Button variant="ghost" size="sm">
          Account
        </Button>
      </ManageAccountButton>
      <SignOutButton
        client={lovable.auth}
        callbackURL="/"
        onSignedOut={() => {
          void router.invalidate();
        }}
        onError={(error) => setAuthError(error.message)}
      >
        <Button variant="outline" size="sm">
          Sign out
        </Button>
      </SignOutButton>
    </div>
  );

  return (
    <Shell right={account}>
      {authError && (
        <p role="alert" className="mb-6 rounded-sm bg-secondary px-4 py-3 text-sm">
          {authError}
        </p>
      )}
      {role.isPending ? (
        <div className="shimmer h-40 rounded-md" aria-label="Checking access" />
      ) : role.isError ? (
        <Centered>
          <h1 className="text-3xl text-forest">Access could not be checked</h1>
          <p className="mt-3 text-sm text-muted-foreground">Please check your connection and try again.</p>
          <Button className="mt-5" onClick={() => void role.refetch()}>
            Try again
          </Button>
        </Centered>
      ) : !role.data ? (
        <Centered>
          <ShieldAlert className="mx-auto size-10 text-amber" strokeWidth={1.3} aria-hidden />
          <h1 className="mt-4 text-3xl text-forest">This account is not a store admin</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            You are signed in{session.user.email ? ` as ${session.user.email}` : ""}, but this account has not been given admin access. Ask the store owner to add it.
          </p>
        </Centered>
      ) : admin.isPending ? (
        <div className="shimmer h-64 rounded-md" aria-label="Loading store data" />
      ) : admin.isError ? (
        <Centered>
          <h1 className="text-3xl text-forest">The store data did not load</h1>
          <Button className="mt-5" onClick={() => void admin.refetch()}>
            Try again
          </Button>
        </Centered>
      ) : (
        <Tabs defaultValue="products">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="settings">Brand &amp; content</TabsTrigger>
            <TabsTrigger value="policies">Policies</TabsTrigger>
          </TabsList>
          <TabsContent value="products" className="mt-6">
            <ProductsTab data={admin.data} />
          </TabsContent>
          <TabsContent value="categories" className="mt-6">
            <CategoriesTab data={admin.data} />
          </TabsContent>
          <TabsContent value="settings" className="mt-6">
            <SettingsTab key={JSON.stringify(admin.data.settings)} data={admin.data} />
          </TabsContent>
          <TabsContent value="policies" className="mt-6">
            <PoliciesTab data={admin.data} />
          </TabsContent>
        </Tabs>
      )}
    </Shell>
  );
}
