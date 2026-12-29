// Everyday screens built from unmodified shadcn components.
import { CircleAlert, MoreHorizontal, Trash2 } from 'lucide-react';
import * as nova from './kits/nova';
import * as rhea from './kits/rhea';

const KITS = { nova, rhea };
const ROLES = [
  { label: 'Owner', value: 'owner' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];
const MEMBERS = [
  ['Ada Byron', 'Owner', 'Active'],
  ['Grace Murray', 'Editor', 'Invited'],
  ['Alan Mathison', 'Viewer', 'Suspended'],
] as const;

export function Screens({ style, mode }: { style: keyof typeof KITS; mode: string }) {
  const ui = KITS[style];

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex flex-wrap gap-2">
        <ui.Button>Send invite</ui.Button>
        <ui.Button variant="secondary">Save draft</ui.Button>
        <ui.Button variant="outline">Preview</ui.Button>
        <ui.Button variant="ghost">Cancel</ui.Button>
        <ui.Button variant="destructive">
          <Trash2 /> Delete
        </ui.Button>
        <ui.Button variant="link">Read the guide</ui.Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ui.Badge>New</ui.Badge>
        <ui.Badge variant="secondary">Draft</ui.Badge>
        <ui.Badge variant="outline">Private</ui.Badge>
        <ui.Badge variant="destructive">Overdue</ui.Badge>
        <span className="rounded-md bg-success px-2 py-0.5 text-xs text-success-foreground">
          Paid
        </span>
        <span className="rounded-md bg-warning px-2 py-0.5 text-xs text-warning-foreground">
          Expiring
        </span>
        <span className="rounded-md bg-info px-2 py-0.5 text-xs text-info-foreground">Beta</span>
        <a href={`#${mode}`} className="text-sm text-primary-text underline underline-offset-4">
          Link with primary-text
        </a>
      </div>

      <ui.Card>
        <ui.CardHeader>
          <ui.CardTitle>Invite a teammate</ui.CardTitle>
          <ui.CardDescription>
            They get an email with a link that lasts seven days.
          </ui.CardDescription>
        </ui.CardHeader>
        <ui.CardContent className="flex flex-col gap-4">
          <ui.Field>
            <ui.FieldLabel htmlFor="email">Email</ui.FieldLabel>
            <ui.Input id="email" type="email" placeholder="name@example.com" />
            <ui.FieldDescription>Use a work address.</ui.FieldDescription>
          </ui.Field>
          <ui.Field data-invalid>
            <ui.FieldLabel htmlFor="team">Team</ui.FieldLabel>
            <ui.Input id="team" aria-invalid defaultValue="Desgin" />
            <ui.FieldError>No team has that name.</ui.FieldError>
          </ui.Field>
          <ui.Select items={ROLES} defaultValue="editor">
            <ui.SelectTrigger aria-label="Role" className="w-full">
              <ui.SelectValue />
            </ui.SelectTrigger>
            <ui.SelectContent>
              {ROLES.map(({ label, value }) => (
                <ui.SelectItem key={value} value={value}>
                  {label}
                </ui.SelectItem>
              ))}
            </ui.SelectContent>
          </ui.Select>
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <label className="flex items-center gap-2">
              <ui.Checkbox defaultChecked /> Notify them
            </label>
            <label className="flex items-center gap-2">
              <ui.Checkbox /> Make admin
            </label>
            <label className="flex items-center gap-2">
              <ui.Switch defaultChecked /> Two-factor
            </label>
            <label className="flex items-center gap-2">
              <ui.Switch /> Guests
            </label>
          </div>
          <ui.RadioGroup defaultValue="week" className="flex gap-6 text-sm">
            <label className="flex items-center gap-2">
              <ui.RadioGroupItem value="week" /> 7 days
            </label>
            <label className="flex items-center gap-2">
              <ui.RadioGroupItem value="month" /> 30 days
            </label>
          </ui.RadioGroup>
          <ui.Slider aria-label="Seats" defaultValue={[40]} />
          <ui.Progress aria-label="Storage" value={65} />
        </ui.CardContent>
        <ui.CardFooter className="flex gap-2">
          <ui.Button>Send</ui.Button>
          <ui.Button variant="destructive">Discard</ui.Button>
        </ui.CardFooter>
      </ui.Card>

      <ui.Tabs defaultValue="members">
        <ui.TabsList>
          <ui.TabsTrigger value="members">Members</ui.TabsTrigger>
          <ui.TabsTrigger value="billing">Billing</ui.TabsTrigger>
          <ui.TabsTrigger value="audit">Audit log</ui.TabsTrigger>
        </ui.TabsList>
        <ui.TabsContent value="members">
          <ui.Table>
            <ui.TableHeader>
              <ui.TableRow>
                <ui.TableHead>Name</ui.TableHead>
                <ui.TableHead>Role</ui.TableHead>
                <ui.TableHead>Status</ui.TableHead>
                <ui.TableHead />
              </ui.TableRow>
            </ui.TableHeader>
            <ui.TableBody>
              {MEMBERS.map(([name, role, status], i) => (
                <ui.TableRow key={name} data-state={i === 0 ? 'selected' : undefined}>
                  <ui.TableCell>{name}</ui.TableCell>
                  <ui.TableCell className="text-muted-foreground">{role}</ui.TableCell>
                  <ui.TableCell>
                    <ui.Badge variant={status === 'Suspended' ? 'destructive' : 'secondary'}>
                      {status}
                    </ui.Badge>
                  </ui.TableCell>
                  <ui.TableCell className="text-right">
                    <ui.DropdownMenu>
                      <ui.DropdownMenuTrigger
                        render={
                          <ui.Button variant="ghost" size="icon" aria-label={`Edit ${name}`} />
                        }
                      >
                        <MoreHorizontal />
                      </ui.DropdownMenuTrigger>
                      <ui.DropdownMenuContent align="end">
                        <ui.DropdownMenuItem>
                          Change role <ui.DropdownMenuShortcut>R</ui.DropdownMenuShortcut>
                        </ui.DropdownMenuItem>
                        <ui.DropdownMenuItem>Copy email</ui.DropdownMenuItem>
                        <ui.DropdownMenuSeparator />
                        <ui.DropdownMenuItem variant="destructive">Remove</ui.DropdownMenuItem>
                      </ui.DropdownMenuContent>
                    </ui.DropdownMenu>
                  </ui.TableCell>
                </ui.TableRow>
              ))}
            </ui.TableBody>
          </ui.Table>
        </ui.TabsContent>
      </ui.Tabs>

      <ui.Alert variant="destructive">
        <CircleAlert />
        <ui.AlertTitle>Payment failed</ui.AlertTitle>
        <ui.AlertDescription>
          Update your card before 12 January to keep access.
        </ui.AlertDescription>
      </ui.Alert>

      <div className="flex gap-3" aria-label="Chart colors">
        <div className="flex h-24 flex-1 items-end gap-2" aria-hidden>
          {[60, 85, 45, 95, 70].map((height, i) => (
            <div
              key={height}
              className="flex-1 rounded-t"
              style={{ height: `${height}%`, background: `var(--chart-${i + 1})` }}
            />
          ))}
        </div>
        <nav className="flex w-48 flex-col gap-1 rounded-lg border border-sidebar-border bg-sidebar p-2 text-sm text-sidebar-foreground">
          <span className="rounded-md bg-sidebar-primary px-2 py-1 text-sidebar-primary-foreground">
            Workspace
          </span>
          <span className="rounded-md bg-sidebar-accent px-2 py-1 text-sidebar-accent-foreground">
            Members
          </span>
          <span className="px-2 py-1">Billing</span>
        </nav>
      </div>
    </div>
  );
}
