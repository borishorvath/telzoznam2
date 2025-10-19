// Test file to verify contacts API with pagination works
"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface Contact {
  id: number
  phoneContact: number
  firstName: string | null
  lastName: string | null
  city: string | null
}

export default function ContactsTest() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const loadContacts = async (pageNum = page) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/contacts?page=${pageNum}&limit=25`)
      if (response.ok) {
        const result = await response.json()
        setContacts(result.data || [])
        setTotal(result.total || 0)
        setTotalPages(result.totalPages || 0)
        setPage(pageNum)
      }
    } catch (error) {
      console.error('Failed to load contacts:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContacts()
  }, [])

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <h1 className="text-2xl font-bold mb-6">Contacts API Test</h1>
      
      <Card className="bg-[#1e1e1e] border-[#2d2d2d] mb-6">
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <p>Total contacts: {total.toLocaleString()}</p>
              <p>Page {page} of {totalPages}</p>
              <p>Showing {contacts.length} contacts</p>
            </div>
            <Button onClick={() => loadContacts()} disabled={loading}>
              {loading ? "Loading..." : "Refresh"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 mb-6">
        {contacts.map((contact) => (
          <Card key={contact.id} className="bg-[#1e1e1e] border-[#2d2d2d]">
            <CardContent className="p-4">
              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">ID: {contact.id}</p>
                  <p>Phone: {contact.phoneContact}</p>
                  <p>Name: {contact.firstName} {contact.lastName}</p>
                  <p>City: {contact.city}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        <Button 
          onClick={() => loadContacts(page - 1)} 
          disabled={page <= 1 || loading}
          variant="outline"
        >
          Previous
        </Button>
        <Button 
          onClick={() => loadContacts(page + 1)} 
          disabled={page >= totalPages || loading}
          variant="outline"
        >
          Next
        </Button>
      </div>
    </div>
  )
}