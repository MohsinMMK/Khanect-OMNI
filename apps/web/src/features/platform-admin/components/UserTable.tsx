'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getWebTrpcClient } from '@/lib/trpc/client'
import type { PlatformUser } from '../hooks/useAllUsers'

type Props = {
  users: PlatformUser[]
  onRefresh: () => void
}

function UserRow({ user, onRefresh }: { user: PlatformUser; onRefresh: () => void }) {
  const [isDeactivating, setIsDeactivating] = useState(false)
  const isDeactivated = user.role === 'deactivated'

  const handleDeactivate = async () => {
    if (!window.confirm(`Deactivate user "${user.fullName ?? user.id}"?`)) return
    setIsDeactivating(true)
    try {
      await getWebTrpcClient().platform.deleteUser.mutate({ userId: user.id })
      onRefresh()
    } finally {
      setIsDeactivating(false)
    }
  }

  return (
    <TableRow>
      <TableCell>
        <div className="font-medium">{user.fullName ?? '—'}</div>
      </TableCell>
      <TableCell>
        {isDeactivated ? (
          <Badge variant="secondary">Deactivated</Badge>
        ) : (
          <span className="text-sm">{user.role ?? '—'}</span>
        )}
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">{user.tenantId ?? '—'}</TableCell>
      <TableCell>
        {!isDeactivated && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDeactivate}
            disabled={isDeactivating}
          >
            Deactivate
          </Button>
        )}
      </TableCell>
    </TableRow>
  )
}

export function UserTable({ users, onRefresh }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Hospital</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-muted-foreground">
              No users found.
            </TableCell>
          </TableRow>
        ) : (
          users.map((user) => (
            <UserRow key={user.id} user={user} onRefresh={onRefresh} />
          ))
        )}
      </TableBody>
    </Table>
  )
}
