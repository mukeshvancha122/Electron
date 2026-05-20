import React, { useState, useEffect, useRef } from 'react'
import { getClients, Client } from '../../services/api/pitch'
import './ClientSearch.css'

interface ClientSearchProps {
  onClientSelect: (client: Client) => void
  selectedClientId?: string
}

export const ClientSearch: React.FC<ClientSearchProps> = ({
  onClientSelect,
  selectedClientId
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [clients, setClients] = useState<Client[]>([])
  const [filteredClients, setFilteredClients] = useState<Client[]>([])
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const clientsData = await getClients()
        setClients(clientsData)
        setFilteredClients(clientsData)
        
        // Set initial selected client
        if (selectedClientId) {
          const client = clientsData.find(c => c.id === selectedClientId)
          if (client) {
            setSelectedClient(client)
            setSearchQuery(client.name)
          }
        }
      } catch (error) {
        console.error('Error fetching clients:', error)
      }
    }

    fetchClients()
  }, [selectedClientId])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredClients(clients)
    } else {
      const filtered = clients.filter(client =>
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      setFilteredClients(filtered)
    }
  }, [searchQuery, clients])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    setIsOpen(true)
  }

  const handleInputFocus = () => {
    setIsOpen(true)
  }

  const handleClientClick = (client: Client) => {
    setSelectedClient(client)
    setSearchQuery(client.name)
    setIsOpen(false)
    onClientSelect(client)
  }

  const handleClear = () => {
    setSearchQuery('')
    setSelectedClient(null)
    setIsOpen(false)
  }

  return (
    <div className="client-search-wrapper" ref={searchRef}>
      <div className="client-search-input-container">
        <svg
          className="client-search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <input
          type="text"
          className="client-search-input"
          placeholder="Search clients..."
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
        />
        {searchQuery && (
          <button
            className="client-search-clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      {isOpen && filteredClients.length > 0 && (
        <div className="client-search-dropdown">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              className={`client-search-item ${selectedClient?.id === client.id ? 'client-search-item--selected' : ''}`}
              onClick={() => handleClientClick(client)}
            >
              <img
                src={client.image ?? 'https://via.placeholder.com/80'}
                alt={client.name}
                className="client-search-item-image"
              />
              <div className="client-search-item-info">
                <div className="client-search-item-name">{client.name}</div>
                {(client.tags?.length ?? 0) > 0 && (
                  <div className="client-search-item-tags">
                    {(client.tags ?? []).slice(0, 2).map((tag, index) => (
                      <span key={index} className="client-search-item-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isOpen && searchQuery && filteredClients.length === 0 && (
        <div className="client-search-dropdown">
          <div className="client-search-no-results">No clients found</div>
        </div>
      )}
    </div>
  )
}

