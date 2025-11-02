/**
 * Marketplace Header Component
 * 
 * Main navigation header for the marketplace
 * Features:
 * - Logo and branding
 * - Navigation menu
 * - Search bar
 * - User actions (cart, favorites, notifications)
 * - Seller dashboard link
 * - Mobile responsive
 */

import React, { useState } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Heart, 
  Bell, 
  User, 
  Settings, 
  LogOut,
  Menu,
  X,
  Star,
  Download,
  Plus,
  Store,
  BarChart3
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '../ui/sheet';

export const MarketplaceHeader: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Mock user data - in real app, this would come from auth context
  const user = {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    avatar: '/api/placeholder/32/32',
    isSeller: true,
    cartItems: 3,
    favorites: 12,
    notifications: 2
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to search results
      console.log('Searching for:', searchQuery);
      // navigate(`/marketplace/search?q=${encodeURIComponent(searchQuery)}`)
    }
  };

  const handleNavigation = (path: string) => {
    console.log('Navigating to:', path);
    // navigate(path)
    setMobileMenuOpen(false);
  };

  const navigationItems = [
    { name: 'Browse', path: '/marketplace', icon: Search },
    { name: 'Categories', path: '/marketplace/categories', icon: BarChart3 },
    { name: 'Popular', path: '/marketplace/popular', icon: Star },
    { name: 'Free', path: '/marketplace/free', icon: Download },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => handleNavigation('/')}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">
                ComponentHub
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6 ml-8">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => handleNavigation(item.path)}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl mx-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search components..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 w-full"
              />
            </form>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-2">
            {/* Seller Dashboard */}
            {user.isSeller && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleNavigation('/seller/dashboard')}
                className="hidden md:flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Sell Components
              </Button>
            )}

            {/* Cart */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleNavigation('/cart')}
              className="relative"
            >
              <ShoppingCart className="w-5 h-5" />
              {user.cartItems > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs">
                  {user.cartItems}
                </Badge>
              )}
            </Button>

            {/* Favorites */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleNavigation('/favorites')}
              className="relative"
            >
              <Heart className="w-5 h-5" />
              {user.favorites > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs">
                  {user.favorites}
                </Badge>
              )}
            </Button>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleNavigation('/notifications')}
              className="relative"
            >
              <Bell className="w-5 h-5" />
              {user.notifications > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs bg-red-500">
                  {user.notifications}
                </Badge>
              )}
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleNavigation('/profile')}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleNavigation('/dashboard')}>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  <span>Dashboard</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleNavigation('/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                {user.isSeller && (
                  <DropdownMenuItem onClick={() => handleNavigation('/seller/dashboard')}>
                    <Store className="mr-2 h-4 w-4" />
                    <span>Seller Dashboard</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleNavigation('/logout')}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-80">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">ComponentHub</span>
          </div>

          <nav className="space-y-4">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.path)}
                  className="flex items-center gap-3 w-full text-left p-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <IconComponent className="w-5 h-5" />
                  <span>{item.name}</span>
                </button>
              );
            })}

            {user.isSeller && (
              <>
                <hr className="my-4" />
                <button
                  onClick={() => handleNavigation('/seller/dashboard')}
                  className="flex items-center gap-3 w-full text-left p-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span>Seller Dashboard</span>
                </button>
              </>
            )}

            <hr className="my-4" />
            
            <button
              onClick={() => handleNavigation('/profile')}
              className="flex items-center gap-3 w-full text-left p-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <User className="w-5 h-5" />
              <span>Profile</span>
            </button>
            
            <button
              onClick={() => handleNavigation('/settings')}
              className="flex items-center gap-3 w-full text-left p-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
            
            <button
              onClick={() => handleNavigation('/logout')}
              className="flex items-center gap-3 w-full text-left p-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Log out</span>
            </button>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default MarketplaceHeader;