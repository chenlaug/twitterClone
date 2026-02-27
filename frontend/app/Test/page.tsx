"use client"
import { Button } from '@/components/ui/button'
import { useTest } from '@/hooks/usetest'
import React from 'react'

export default function TestPage() {
    const { data, isLoading, refetch } = useTest()
    console.log(data);
    console.log(process.env.NEXT_PUBLIC_API_URL);
    
  return (
  <>
  <Button onClick={() => refetch()}>
    {isLoading ? 'Loading...' : JSON.stringify(data)}
  </Button>
  </>
    
  )
}
