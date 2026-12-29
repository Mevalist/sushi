import type { Dish } from '../types';

export const DEFAULT_DISHES: Dish[] = [
  // Nigiri
  { id: 'nig-salmone', name: 'Nigiri Salmone', category: 'Nigiri', piecesPerServing: 1 },
  { id: 'nig-tonno', name: 'Nigiri Tonno', category: 'Nigiri', piecesPerServing: 1 },
  { id: 'nig-branzino', name: 'Nigiri Branzino', category: 'Nigiri', piecesPerServing: 1 },
  { id: 'nig-gambero', name: 'Nigiri Gambero Cotto', category: 'Nigiri', piecesPerServing: 1 },
  { id: 'nig-gambero-crudo', name: 'Nigiri Gambero Crudo', category: 'Nigiri', piecesPerServing: 1 },
  { id: 'nig-salmone-scottato', name: 'Nigiri Salmone Scottato', category: 'Nigiri', piecesPerServing: 1 },
  { id: 'nig-anguilla', name: 'Nigiri Anguilla', category: 'Nigiri', piecesPerServing: 1 },

  // Uramaki
  { id: 'ura-salmone-avo', name: 'Uramaki Salmone Avocado', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-philadelphia', name: 'Uramaki Philadelphia', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-california', name: 'Uramaki California', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-spicy-salmon', name: 'Uramaki Spicy Salmon', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-spicy-tuna', name: 'Uramaki Spicy Tuna', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-ebiten', name: 'Uramaki Ebiten (Tempura)', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-rainbow', name: 'Uramaki Rainbow', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-miura', name: 'Uramaki Miura', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-mango', name: 'Uramaki Salmone Mango', category: 'Uramaki', piecesPerServing: 1 },
  { id: 'ura-tiger', name: 'Tiger Roll', category: 'Uramaki', piecesPerServing: 1 },

  // Hosomaki
  { id: 'hoso-salmone', name: 'Hosomaki Salmone', category: 'Hosomaki', piecesPerServing: 1 },
  { id: 'hoso-tonno', name: 'Hosomaki Tonno', category: 'Hosomaki', piecesPerServing: 1 },
  { id: 'hoso-avocado', name: 'Hosomaki Avocado', category: 'Hosomaki', piecesPerServing: 1 },
  { id: 'hoso-cetriolo', name: 'Hosomaki Cetriolo', category: 'Hosomaki', piecesPerServing: 1 },
  { id: 'hoso-fritto', name: 'Hosomaki Fritto Philadelphia', category: 'Hosomaki', piecesPerServing: 1 },

  // Sashimi
  { id: 'sash-salmone', name: 'Sashimi Salmone', category: 'Sashimi', piecesPerServing: 1 },
  { id: 'sash-tonno', name: 'Sashimi Tonno', category: 'Sashimi', piecesPerServing: 1 },
  { id: 'sash-misto', name: 'Sashimi Misto', category: 'Sashimi', piecesPerServing: 1 },
  { id: 'sash-ricciola', name: 'Sashimi Ricciola', category: 'Sashimi', piecesPerServing: 1 },

  // Temaki
  { id: 'tem-salmone', name: 'Temaki Salmone Avocado', category: 'Temaki', piecesPerServing: 1 },
  { id: 'tem-tonno', name: 'Temaki Spicy Tuna', category: 'Temaki', piecesPerServing: 1 },
  { id: 'tem-ebiten', name: 'Temaki Ebiten', category: 'Temaki', piecesPerServing: 1 },

  // Gunkan
  { id: 'gun-tobiko', name: 'Gunkan Tobiko', category: 'Gunkan', piecesPerServing: 1 },
  { id: 'gun-spicy-salmon', name: 'Gunkan Spicy Salmon', category: 'Gunkan', piecesPerServing: 1 },
  { id: 'gun-wakame', name: 'Gunkan Wakame', category: 'Gunkan', piecesPerServing: 1 },
  { id: 'gun-zucchina', name: 'Gunkan Zucchina Phil', category: 'Gunkan', piecesPerServing: 1 },

  // Tartare
  { id: 'tar-salmone', name: 'Tartare Salmone Avocado', category: 'Tartare', piecesPerServing: 1 },
  { id: 'tar-tonno', name: 'Tartare Tonno', category: 'Tartare', piecesPerServing: 1 },
  { id: 'carp-misto', name: 'Carpaccio Misto', category: 'Tartare', piecesPerServing: 1 },

  // Caldi
  { id: 'cal-gyoza', name: 'Gyoza (Ravioli)', category: 'Caldi', piecesPerServing: 1 },
  { id: 'cal-edamame', name: 'Edamame', category: 'Caldi', piecesPerServing: 1 },
  { id: 'cal-involtini', name: 'Involtini Primavera', category: 'Caldi', piecesPerServing: 1 },
  { id: 'cal-tempura-gamberi', name: 'Tempura di Gamberi', category: 'Caldi', piecesPerServing: 1 },
  { id: 'cal-takoyaki', name: 'Takoyaki', category: 'Caldi', piecesPerServing: 1 },
  { id: 'cal-wakame', name: 'Insalata Wakame', category: 'Caldi', piecesPerServing: 1 },

  // Riso e Noodles
  { id: 'ris-cantonese', name: 'Riso alla Cantonese', category: 'Riso e Noodles', piecesPerServing: 1 },
  { id: 'ris-salmone', name: 'Riso Saltato Salmone', category: 'Riso e Noodles', piecesPerServing: 1 },
  { id: 'noo-udon', name: 'Yaki Udon Gamberi', category: 'Riso e Noodles', piecesPerServing: 1 },
  { id: 'noo-ramen', name: 'Ramen', category: 'Riso e Noodles', piecesPerServing: 1 },

  // Dolci
  { id: 'dol-mochi', name: 'Mochi Gelato', category: 'Dolci', piecesPerServing: 1 },
  { id: 'dol-dorayaki', name: 'Dorayaki', category: 'Dolci', piecesPerServing: 1 },
  { id: 'dol-cheesecake', name: 'Cheesecake Matcha', category: 'Dolci', piecesPerServing: 1 },
];
