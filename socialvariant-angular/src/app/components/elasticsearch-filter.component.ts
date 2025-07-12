import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Observable, BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil, map, startWith } from 'rxjs/operators';
import { SharedUiModule } from '../shared/shared-ui.module';
import { CommonModule } from '@angular/common';
// Import the BookSearchService from the service file
import { BookSearchService } from '../services/elasticsearch-filter.service';
import { NzPageHeaderComponent } from "ng-zorro-antd/page-header";
import { NzBreadCrumbComponent } from "ng-zorro-antd/breadcrumb";
import { NzSpaceComponent } from "ng-zorro-antd/space";
import { NzBadgeComponent } from "ng-zorro-antd/badge";
import { NzTabsComponent } from "ng-zorro-antd/tabs";
import { NzTabComponent } from "ng-zorro-antd/tabs";
import { NzListComponent } from "ng-zorro-antd/list";
import { NzListItemComponent, NzListItemMetaComponent } from "ng-zorro-antd/list";

import { NzPopoverModule } from 'ng-zorro-antd/popover';
// Remove unused NzGridModule and NzIconModule imports if present
import { NzSliderValue } from 'ng-zorro-antd/slider';
import { animate, style, transition, trigger } from '@angular/animations';
//import { ScrollingModule } from '@angular/cdk/scrolling';

interface Book {
  id: string;
  title: string;
  authors: string[];
  description?: string;
  price_gbp: number;
  rating: number;
  language: string;
  coverImage?: string;
  publishedDate?: Date;
  topics?: string[];
}

interface SearchResults {
  books: Book[];
  totalCount: number;
  averageRating: number;
}

interface FilterOption {
  key: string;
  count: number;
}

interface CheckboxOption {
  value: string;
  label: string;
  count: number;
}

interface SearchStats {
  totalCount: number;
  averageRating: number;
}

interface FilterPreset {
  id: string;
  name: string;
  filters: any;
  createdAt: Date;
}

@Component({
  selector: 'app-elasticsearch-filter',
  templateUrl: './elasticsearch-filter.component.html',
  styleUrls: ['./elasticsearch-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, NzPageHeaderComponent, NzBreadCrumbComponent, SharedUiModule, NzSpaceComponent, NzBadgeComponent, NzTabsComponent, NzTabComponent, NzListComponent, NzListItemComponent, NzListItemMetaComponent, NzPopoverModule],
   animations: [
    trigger('slideToggle', [
      transition(':enter', [
        style({ height: '0px', overflow: 'hidden' }),
        animate('300ms ease-in-out', style({ height: '*' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in-out', style({ height: '0px', overflow: 'hidden' }))
      ])
    ])
  ]
})
export class ElasticsearchFilterComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private searchSubject = new BehaviorSubject<string>('');
  private filtersSubject = new BehaviorSubject<any>({});
  
  // Form
  filterForm!: FormGroup;
  
  // Data properties (simplified for performance)
  books: Book[] = [];
  searchStats: SearchStats = { totalCount: 0, averageRating: 0 };
  isLoading = false;
  hasSearched = false;
  searchTerm = '';
  
  // Filter options (pre-computed arrays for performance)
  saisineTypesArray: FilterOption[] = [];
  meetingTypesArray: FilterOption[] = [];
  decisionTypesArray: FilterOption[] = [];
  topicsCheckboxOptions: CheckboxOption[] = [];
  authorsCheckboxOptions: CheckboxOption[] = [];
  
  // UI State
  isCollapsed = false;
  currentViewMode = 'grid';
  isPresetsModalVisible = false;
  
  // Filter state
  selectedTopics: string[] = [];
  selectedAuthors: string[] = [];
  priceRange: [number, number] = [0, 100];
  minRating = 0;
  hasActiveFilters = false;
  
  // Suggestions
  suggestions$: Observable<any[]> = new Observable();
  public advancedFiltersExpanded: boolean = false;
  // Presets
  savedPresets: FilterPreset[] = [];

  // Edit Book Modal State
  editBookModalVisible = false;
  editingBook: (Book & { authorsString?: string }) | null = null;

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.initializeForm();
  }

    toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    
    // Force layout recalculation after animation
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 300);
  }
 onCollapsedChange(collapsed: boolean): void {
    this.isCollapsed = collapsed;
    
    // Trigger change detection after state change
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 50);
  }

 


  ngOnInit(): void {
    this.setupSearchObservables();
    this.loadSavedPresets();
    this.initializeFilterOptions();
     this.handleResponsiveSidebar();
    
    // Listen for window resize
    window.addEventListener('resize', () => {
      this.handleResponsiveSidebar();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


  
public createNewBook(): void {
  // TODO: Implement book creation logic, e.g. open a modal or navigate to a form
  console.log('createNewBook called');
}
  private initializeForm(): void {
    this.filterForm = this.fb.group({
      searchTerm: [''],
      topics: [[]],
      authors: [[]],
      minPrice: [0],
      maxPrice: [100],
      minRating: [0],
      language: [''],
      sortBy: ['relevance'],
      sortOrder: ['desc'],
      dateRange: [null],
      saisine_type: [''],
      meeting_type: [''],
      decision_type: ['']
    });
  }
onAdvancedFiltersToggle(isActive: boolean): void {
  this.advancedFiltersExpanded = isActive;
  this.cdr.detectChanges();
}

// Alternative method if you want to handle the toggle manually:
toggleAdvancedFilters(): void {
  this.advancedFiltersExpanded = !this.advancedFiltersExpanded;
  this.cdr.detectChanges();
}
  private setupSearchObservables(): void {
    // Search term observable
    this.filterForm.get('searchTerm')?.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.searchSubject.next(term);
      this.searchTerm = term;
    });

    // Filters observable
    this.filterForm.valueChanges.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(filters => {
      this.filtersSubject.next(filters);
      this.updateFilterState(filters);
    });

    // Combined search and filter observable
    combineLatest([
      this.searchSubject.asObservable(),
      this.filtersSubject.asObservable()
    ]).pipe(
      debounceTime(100),
      takeUntil(this.destroy$)
    ).subscribe(([searchTerm, filters]) => {
      this.performSearch(searchTerm, filters);
    });

    // Setup suggestions
    this.suggestions$ = this.searchSubject.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      map(term => this.getSuggestions(term)),
      startWith([])
    );
  }

  private performSearch(searchTerm: string, filters: any): void {
    this.isLoading = true;
    this.cdr.markForCheck();

    // Simulate API call with setTimeout
    setTimeout(() => {
      const results = this.mockBookSearch(searchTerm, filters);
      // Debug logging for search results
      console.log('[DEBUG] Search Term:', searchTerm);
      console.log('[DEBUG] Filters:', filters);
      console.log('[DEBUG] Search Results:', results);
      if (results.books.length > 0) {
        results.books.forEach((book, idx) => {
          console.log(`[DEBUG] Book #${idx + 1}:`, book);
          if (!book.coverImage) {
            console.warn(`[DEBUG] Book #${idx + 1} missing coverImage!`, book);
          } else {
            console.log(`[DEBUG] Book #${idx + 1} coverImage:`, book.coverImage);
          }
        });
      } else {
        console.warn('[DEBUG] No books found for search/filter criteria.');
      }
      this.books = results.books;
      this.searchStats = {
        totalCount: results.totalCount,
        averageRating: results.averageRating
      };
      this.hasSearched = true;
      this.isLoading = false;
      this.cdr.markForCheck();
    }, 300);
  }

  private mockBookSearch(searchTerm: string, filters: any): SearchResults {
    // Enhanced mock data for demonstration
    const mockBooks: Book[] = [
      {
        id: '1',
        title: 'Advanced Angular Development',
        authors: ['John Smith', 'Jane Doe'],
        description: 'A comprehensive guide to building scalable Angular applications with advanced patterns and best practices.',
        price_gbp: 29.99,
        rating: 4.5,
        language: 'English',
        topics: ['Programming', 'Web Development', 'Angular'],
        publishedDate: new Date('2023-01-15'),
        coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'
      },
      {
        id: '2',
        title: 'TypeScript Mastery',
        authors: ['Mike Johnson'],
        description: 'Master TypeScript for modern web development with practical examples and real-world projects.',
        price_gbp: 34.99,
        rating: 4.8,
        language: 'English',
        topics: ['Programming', 'TypeScript', 'JavaScript'],
        publishedDate: new Date('2023-03-20'),
        coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'

      },
      {
        id: '3',
        title: 'React Performance Optimization',
        authors: ['Sarah Wilson'],
        description: 'Optimize your React applications for better performance with advanced techniques and patterns.',
        price_gbp: 27.50,
        rating: 4.2,
        language: 'English',
        topics: ['Programming', 'React', 'Performance'],
        publishedDate: new Date('2023-02-10'),
        coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'

      },
      {
        id: '4',
        title: 'The Great Gatsby',
        authors: ['F. Scott Fitzgerald'],
        description: 'A classic American novel set in the Jazz Age, exploring themes of wealth, love, and the American Dream.',
        price_gbp: 12.99,
        rating: 4.3,
        language: 'English',
        topics: ['Fiction', 'Classic Literature'],
        publishedDate: new Date('1925-04-10'),
        coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'

      },
      {
        id: '5',
        title: 'JavaScript: The Good Parts',
        authors: ['Douglas Crockford'],
        description: 'Discover the beautiful, elegant, lightweight, and highly expressive language that lies at the heart of JavaScript.',
        price_gbp: 24.99,
        rating: 4.6,
        language: 'English',
        topics: ['Programming', 'JavaScript', 'Web Development'],
        publishedDate: new Date('2008-05-01'),
        coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'

      },
      {
        id: '6',
        title: 'Clean Code',
        authors: ['Robert C. Martin'],
        description: 'A handbook of agile software craftsmanship that presents a revolutionary paradigm with practical advice.',
        price_gbp: 35.99,
        rating: 4.7,
        language: 'English',
        topics: ['Programming', 'Software Engineering', 'Best Practices'],
        publishedDate: new Date('2008-08-01'),
        coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'

      },
      {
        id: '7',
        title: 'Sapiens: A Brief History of Humankind',
        authors: ['Yuval Noah Harari'],
        description: 'An exploration of how Homo sapiens came to dominate Earth and what it means for our future.',
        price_gbp: 16.99,
        rating: 4.4,
        language: 'English',
        topics: ['Non-Fiction', 'History', 'Science'],
        publishedDate: new Date('2011-01-01'),
         coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'
      },
      {
        id: '8',
        title: 'The Pragmatic Programmer',
        authors: ['Andrew Hunt', 'David Thomas'],
        description: 'Your journey to mastery in the art of software development and programming craftsmanship.',
        price_gbp: 42.99,
        rating: 4.8,
        language: 'English',
        topics: ['Programming', 'Software Engineering', 'Career Development'],
        publishedDate: new Date('1999-10-20'),
         coverImage: 'data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 32 32%27><circle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23e0e0e0%27/><text x=%2716%27 y=%2721%27 text-anchor=%27middle%27 font-size=%2714%27 fill=%27%23777%27>BK</text></svg>'
      }
    ];

    // Filter books based on search criteria
    let filteredBooks = mockBooks;

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filteredBooks = filteredBooks.filter(book =>
        book.title.toLowerCase().includes(searchLower) ||
        book.authors.some(author => author.toLowerCase().includes(searchLower)) ||
        book.topics?.some(topic => topic.toLowerCase().includes(searchLower)) ||
        book.description?.toLowerCase().includes(searchLower)
      );
    }

    // Apply filters
    if (filters.topics && filters.topics.length > 0) {
      filteredBooks = filteredBooks.filter(book =>
        book.topics?.some(topic => filters.topics.includes(topic))
      );
    }

    if (filters.authors && filters.authors.length > 0) {
      filteredBooks = filteredBooks.filter(book =>
        book.authors.some(author => filters.authors.includes(author))
      );
    }

    if (filters.minPrice !== undefined) {
      filteredBooks = filteredBooks.filter(book => book.price_gbp >= filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      filteredBooks = filteredBooks.filter(book => book.price_gbp <= filters.maxPrice);
    }

    if (filters.minRating !== undefined) {
      filteredBooks = filteredBooks.filter(book => book.rating >= filters.minRating);
    }

    if (filters.language) {
      filteredBooks = filteredBooks.filter(book => book.language === filters.language);
    }

    // Date range filter
    if (filters.dateRange && filters.dateRange.length === 2) {
      const [startDate, endDate] = filters.dateRange;
      filteredBooks = filteredBooks.filter(book => {
        if (!book.publishedDate) return false;
        return book.publishedDate >= startDate && book.publishedDate <= endDate;
      });
    }

    // Sort results
    if (filters.sortBy) {
      filteredBooks.sort((a, b) => {
        const order = filters.sortOrder === 'desc' ? -1 : 1;
        switch (filters.sortBy) {
          case 'title':
            return order * a.title.localeCompare(b.title);
          case 'price':
            return order * (a.price_gbp - b.price_gbp);
          case 'rating':
            return order * (a.rating - b.rating);
          case 'date':
            return order * ((a.publishedDate?.getTime() || 0) - (b.publishedDate?.getTime() || 0));
          default:
            return 0;
        }
      });
    }

    const averageRating = filteredBooks.length > 0 
      ? filteredBooks.reduce((sum, book) => sum + book.rating, 0) / filteredBooks.length 
      : 0;

    return {
      books: filteredBooks,
      totalCount: filteredBooks.length,
      averageRating: Math.round(averageRating * 10) / 10
    };
  }

  private getSuggestions(term: string): any[] {
    if (!term || term.length < 2) return [];
    
    const mockSuggestions = [
      { value: 'Angular Development', category: 'Topic' },
      { value: 'TypeScript Programming', category: 'Topic' },
      { value: 'React Components', category: 'Topic' },
      { value: 'JavaScript Fundamentals', category: 'Topic' },
      { value: 'Web Performance', category: 'Topic' },
      { value: 'Node.js Backend', category: 'Topic' },
      { value: 'Clean Code', category: 'Book' },
      { value: 'Fiction', category: 'Genre' },
      { value: 'Non-Fiction', category: 'Genre' },
      { value: 'Programming', category: 'Topic' },
      { value: 'Software Engineering', category: 'Topic' },
      { value: 'John Smith', category: 'Author' },
      { value: 'Jane Doe', category: 'Author' },
      { value: 'Mike Johnson', category: 'Author' },
      { value: 'Sarah Wilson', category: 'Author' },
      { value: 'Robert C. Martin', category: 'Author' },
      { value: 'Douglas Crockford', category: 'Author' }
    ];

    return mockSuggestions
      .filter(suggestion => suggestion.value.toLowerCase().includes(term.toLowerCase()))
      .slice(0, 8);
  }

  private updateFilterState(filters: any): void {
    this.selectedTopics = filters.topics || [];
    this.selectedAuthors = filters.authors || [];
    this.priceRange = [filters.minPrice || 0, filters.maxPrice || 100];
    this.minRating = filters.minRating || 0;
    
    this.hasActiveFilters = !!(
      this.selectedTopics.length > 0 ||
      this.selectedAuthors.length > 0 ||
      this.priceRange[0] > 0 ||
      this.priceRange[1] < 100 ||
      this.minRating > 0 ||
      filters.language
    );
  }

  private initializeFilterOptions(): void {
    // Initialize filter options with mock data
    this.topicsCheckboxOptions = [
      { value: 'Programming', label: 'Programming', count: 156 },
      { value: 'Web Development', label: 'Web Development', count: 89 },
      { value: 'Angular', label: 'Angular', count: 45 },
      { value: 'TypeScript', label: 'TypeScript', count: 32 },
      { value: 'React', label: 'React', count: 67 },
      { value: 'JavaScript', label: 'JavaScript', count: 98 },
      { value: 'Fiction', label: 'Fiction', count: 234 },
      { value: 'Non-Fiction', label: 'Non-Fiction', count: 189 },
      { value: 'Science', label: 'Science', count: 76 }
    ];

    this.authorsCheckboxOptions = [
      { value: 'John Smith', label: 'John Smith', count: 12 },
      { value: 'Jane Doe', label: 'Jane Doe', count: 8 },
      { value: 'Mike Johnson', label: 'Mike Johnson', count: 15 },
      { value: 'Sarah Wilson', label: 'Sarah Wilson', count: 6 },
      { value: 'Robert Brown', label: 'Robert Brown', count: 9 },
      { value: 'Emily Davis', label: 'Emily Davis', count: 11 }
    ];

    // Initialize advanced filter options
    this.saisineTypesArray = [
      { key: 'Type A', count: 45 },
      { key: 'Type B', count: 32 },
      { key: 'Type C', count: 28 },
      { key: 'Type D', count: 19 }
    ];

    this.meetingTypesArray = [
      { key: 'Regular Meeting', count: 67 },
      { key: 'Special Meeting', count: 23 },
      { key: 'Emergency Meeting', count: 12 },
      { key: 'Annual Meeting', count: 8 }
    ];

    this.decisionTypesArray = [
      { key: 'Approved', count: 89 },
      { key: 'Rejected', count: 34 },
      { key: 'Pending', count: 45 },
      { key: 'Under Review', count: 21 }
    ];
  }

  private loadSavedPresets(): void {
    // Load presets from localStorage or service
    const saved = localStorage.getItem('bookSearchPresets');
    if (saved) {
      this.savedPresets = JSON.parse(saved);
    }
  }

  // Public methods for template
  onSearch(term: string): void {
    this.filterForm.patchValue({ searchTerm: term });
  }

  onFilterChange(): void {
    // Form changes are automatically handled by observables
  }

  clearFilters(): void {
    this.filterForm.reset({
      searchTerm: this.searchTerm,
      topics: [],
      authors: [],
      minPrice: 0,
      maxPrice: 100,
      minRating: 0,
      language: '',
      sortBy: 'relevance',
      sortOrder: 'desc'
    });
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  changeViewMode(mode: string): void {
    this.currentViewMode = mode;
  }

  savePreset(name: string): void {
    const preset: FilterPreset = {
      id: Date.now().toString(),
      name,
      filters: this.filterForm.value,
      createdAt: new Date()
    };

    this.savedPresets.push(preset);
    localStorage.setItem('bookSearchPresets', JSON.stringify(this.savedPresets));
    this.cdr.markForCheck();
  }

  loadPreset(preset: FilterPreset): void {
    this.filterForm.patchValue(preset.filters);
  }

  deletePreset(presetId: string): void {
    this.savedPresets = this.savedPresets.filter(p => p.id !== presetId);
    localStorage.setItem('bookSearchPresets', JSON.stringify(this.savedPresets));
    this.cdr.markForCheck();
  }

  showPresetsModal(): void {
    this.isPresetsModalVisible = true;
  }

  hidePresetsModal(): void {
    this.isPresetsModalVisible = false;
  }

  trackByBookId(index: number, book: Book): string {
    return book.id;
  }

  trackByPresetId(index: number, preset: FilterPreset): string {
    return preset.id;
  }

  // Missing functions from HTML template

  // Debounced search function
  performSearchDebounced(): void {
    const searchTerm = this.filterForm.get('searchTerm')?.value || '';
    this.searchSubject.next(searchTerm);
  }

  // Suggestion selection
  selectSuggestion(event: any): void {
    let suggestion: string;
    // Support both NZ AutoComplete event and plain string
    if (event && event.nzOption && typeof event.nzOption.nzValue === 'string') {
      suggestion = event.nzOption.nzValue;
    } else if (typeof event === 'string') {
      suggestion = event;
    } else {
      suggestion = '';
    }
    if (suggestion) {
      this.filterForm.patchValue({ searchTerm: suggestion });
      this.searchSubject.next(suggestion);
    }
  }

  // Quick search functions
  quickSearchOptimized(category: string): void {
    let searchTerm = '';
    switch (category) {
      case 'fiction':
        searchTerm = 'fiction';
        break;
      case 'non-fiction':
        searchTerm = 'non-fiction';
        break;
      case 'bestsellers':
        searchTerm = 'bestsellers';
        break;
    }
    this.filterForm.patchValue({ searchTerm });
    this.searchSubject.next(searchTerm);
  }

  

  // Debounced sort change
  onSortChangeDebounced(value: any): void {
    // The form value change will trigger the search automatically
    // This is just for any additional UI feedback
  }
onPriceRangeChangeDebounced(priceRange: NzSliderValue) {
    // Ensure priceRange is always [number, number]
    let range: [number, number];
    if (Array.isArray(priceRange) && priceRange.length === 2) {
        range = [priceRange[0], priceRange[1]];
               this.filterForm.patchValue({
      minPrice: priceRange[0],
      maxPrice: priceRange[1]
    });
    } else if (typeof priceRange === 'number') {
      range = [priceRange, priceRange];

    } else {
        range = [0, 100]; // fallback default
    }
    // your logic here, using 'range'
    
  }

  // Price range change handler
  // onPriceRangeChangeDebounced(value: [number, number]): void {
  //   this.priceRange = value;
  //   this.filterForm.patchValue({
  //     minPrice: value[0],
  //     maxPrice: value[1]
  //   });
  // }

  // Price formatter for slider
  priceFormatter = (value: number): string => {
    return `£${value}`;
  };

  // Rating change handler
  onRatingChangeDebounced(rating: number): void {
    this.minRating = rating;
    this.filterForm.patchValue({ minRating: rating });
  }

  // Date range change handler
  onDateRangeChangeDebounced(dateRange: Date[]): void {
    this.filterForm.patchValue({ dateRange });
  }

  // Advanced filter change handler
  onAdvancedFilterChangeDebounced(filterType: string, value: any): void {
    // The form control change will trigger the search automatically
    console.log(`Advanced filter ${filterType} changed to:`, value);
  }

  // Topics change handler
  onTopicsChangeDebounced(topics: string[]): void {
    this.selectedTopics = topics;
    this.filterForm.patchValue({ topics });
  }

  // Authors change handler
  onAuthorsChangeDebounced(authors: string[]): void {
    this.selectedAuthors = authors;
    this.filterForm.patchValue({ authors });
  }

  // Remove specific topic filter
  removeTopicFilterOptimized(topic: string): void {
    this.selectedTopics = this.selectedTopics.filter(t => t !== topic);
    this.filterForm.patchValue({ topics: this.selectedTopics });
  }

  // Remove specific author filter
  removeAuthorFilterOptimized(author: string): void {
    this.selectedAuthors = this.selectedAuthors.filter(a => a !== author);
    this.filterForm.patchValue({ authors: this.selectedAuthors });
  }

  // Clear all filters
  clearAllFiltersOptimized(): void {
    this.clearFilters();
  }

  // Save filter preset
  saveFilterPresetOptimized(): void {
    // Show input dialog for preset name
    const name = prompt('Enter preset name:');
    if (name && name.trim()) {
      this.savePreset(name.trim());
    }
  }

  // Open presets modal
  openPresetsModalOptimized(): void {
    this.showPresetsModal();
  }

  // Close presets modal
  closePresetsModalOptimized(): void {
    this.hidePresetsModal();
  }

  // Load filter preset
  loadFilterPresetOptimized(preset: FilterPreset): void {
    this.loadPreset(preset);
    this.hidePresetsModal();
  }

  // Delete filter preset
  deleteFilterPresetOptimized(preset: FilterPreset): void {
    this.deletePreset(preset.id);
  }

  // Set view mode
  setViewModeOptimized(mode: string): void {
    this.changeViewMode(mode);
  }

  // Book action handlers
  viewBookDetailsOptimized(book: Book): void {
    console.log('Viewing book details:', book);
    // Implement book details view logic
  }

  editBookOptimized(book: Book): void {
    console.log('Editing book:', book);
    // Open modal and set editing book
    this.editBookModalVisible = true;
    // Add authorsString for editing authors as comma separated
    this.editingBook = { ...book, authorsString: book.authors.join(', ') };
    this.cdr.markForCheck();
  }

  deleteBookOptimized(book: Book): void {
    console.log('Deleting book:', book);
    // Implement book deletion logic with confirmation
  }

  closeEditBookModal(): void {
    this.editBookModalVisible = false;
    this.editingBook = null;
    this.cdr.markForCheck();
  }

  saveEditedBook(): void {
    if (this.editingBook) {
      // Update authors from authorsString
      const updatedAuthors = this.editingBook.authorsString?.split(',').map(a => a.trim()).filter(a => a) || [];
      // Find and update the book in the books array
      const idx = this.books.findIndex(b => b.id === this.editingBook!.id);
      if (idx > -1) {
        this.books[idx] = {
          ...this.books[idx],
          ...this.editingBook,
          authors: updatedAuthors
        };
      }
      this.closeEditBookModal();
      this.cdr.markForCheck();
    }
  }

// Quick action methods for collapsed icons
  focusSearchInput(): void {
    // If collapsed, expand first then focus
    if (this.isCollapsed) {
      this.toggleSidebar();
      setTimeout(() => {
        const searchInput = document.querySelector('input[formControlName="searchTerm"]') as HTMLInputElement;
        searchInput?.focus();
      }, 350);
    }
  }

  quickSort(): void {
    if (this.isCollapsed) {
      this.toggleSidebar();
    }
    // You can add quick sort logic here
  }

  quickPriceFilter(): void {
    if (this.isCollapsed) {
      this.toggleSidebar();
      setTimeout(() => {
        // Focus on price range slider
        const priceSlider = document.querySelector('.ant-slider');
        priceSlider?.scrollIntoView({ behavior: 'smooth' });
      }, 350);
    }
  }

  quickRatingFilter(): void {
    if (this.isCollapsed) {
      this.toggleSidebar();
      setTimeout(() => {
        // Focus on rating component
        const ratingComponent = document.querySelector('nz-rate');
        ratingComponent?.scrollIntoView({ behavior: 'smooth' });
      }, 350);
    }
  }

  quickTopicsFilter(): void {
    if (this.isCollapsed) {
      this.toggleSidebar();
      setTimeout(() => {
        // Scroll to topics section
        const topicsSection = document.querySelector('.filter-section:has(nz-checkbox-group)');
        topicsSection?.scrollIntoView({ behavior: 'smooth' });
      }, 350);
    }
  }

  quickAuthorsFilter(): void {
    if (this.isCollapsed) {
      this.toggleSidebar();
      setTimeout(() => {
        // Focus on authors select
        const authorsSelect = document.querySelector('nz-select[formControlName="authors"]');
        authorsSelect?.scrollIntoView({ behavior: 'smooth' });
      }, 350);
    }
  }

  // Get count of active filters for badge
  getActiveFiltersCount(): number {
    let count = 0;
    
    if (this.selectedTopics && this.selectedTopics.length > 0) {
      count += this.selectedTopics.length;
    }
    
    if (this.selectedAuthors && this.selectedAuthors.length > 0) {
      count += this.selectedAuthors.length;
    }
    
    // Add other active filters
    if (this.filterForm.get('saisine_type')?.value) count++;
    if (this.filterForm.get('meeting_type')?.value) count++;
    if (this.filterForm.get('decision_type')?.value) count++;
    if (this.filterForm.get('dateRange')?.value) count++;
    if (this.minRating > 0) count++;
    if (this.priceRange[0] > 0 || this.priceRange[1] < 100) count++;
    
    return count;
  }

  // Alternative method with explicit width management
  getSidebarWidth(): number {
    return this.isCollapsed ? 80 : 400;
  }

  // Method to handle responsive sidebar
  handleResponsiveSidebar(): void {
    const screenWidth = window.innerWidth;
    
    if (screenWidth < 768) {
      this.isCollapsed = true;
    } else if (screenWidth > 1200) {
      this.isCollapsed = false;
    }
  }

  // Call this in ngOnInit or constructor
  
  // Get book description
  getBookDescription(book: Book): string {
    return book.description || 'No description available';
  }

  // Search by author
  searchByAuthorOptimized(author: string): void {
    this.filterForm.patchValue({ searchTerm: author });
    this.searchSubject.next(author);
  }

  // Additional tracking functions for template
  trackBySuggestion(index: number, suggestion: any): string {
    return suggestion.value || suggestion;
  }

  trackByOption(index: number, option: FilterOption): string {
    return option.key;
  }

  trackByTopic(index: number, topic: CheckboxOption): string {
    return topic.value;
  }

  trackByAuthor(index: number, author: CheckboxOption): string {
    return author.value;
  }

  trackByString(index: number, item: string): string {
    return item;
  }

  trackByBook(index: number, book: Book): string {
    return book.id;
  }

  trackByPreset(index: number, preset: FilterPreset): string {
    return preset.id;
  }

   
  
  



  // Alternative method to handle the expansion state
  handleSidebarToggle(): void {
    this.isCollapsed = !this.isCollapsed;
    
    // If expanding, ensure advanced filters remain in their previous state
    if (!this.isCollapsed) {
      // Restore any previously expanded states
      this.advancedFiltersExpanded = this.advancedFiltersExpanded || false;
    }
    
    // Force re-render of the sidebar content
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }
}