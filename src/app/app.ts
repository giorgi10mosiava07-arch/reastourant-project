import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; // აუცილებელია ფილტრის სლაიდერისთვის
import { CategoryService } from './services/category';
import { ProductService } from './services/product';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule], // აქ დავამატეთ FormsModule
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnInit {
  categories: any[] = [];
  products: any[] = [];
  cart: any[] = [];
  showCart: boolean = false;
  
  // ფილტრის მნიშვნელობა (Screenshot 2026-02-25 233712_2.png-ის მიხედვით)
  spicinessValue: number = 0; 

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // კატეგორიების წამოღება
    this.categoryService.getCategories().subscribe((res: any) => {
      this.categories = res;
    });
    // საწყის ეტაპზე ყველა პროდუქტის გამოჩენა
    this.getProductsByCategory(null);
  }

  // პროდუქტების ფილტრაცია კატეგორიით
  getProductsByCategory(categoryId: number | null): void {
    let url = 'https://restaurant.stepprojects.ge/api/Products/GetAll';
    if (categoryId !== null) {
      url = `https://restaurant.stepprojects.ge/api/Products/GetFiltered?categoryId=${categoryId}`;
    }
    
    this.productService.getProductsCustomUrl(url).subscribe((res: any) => {
      this.products = res;
    });
    this.showCart = false; // კატეგორიაზე დაჭერისას ვბრუნდებით მენიუში
  }

  // კალათაში დამატება API-ს გამოყენებით (რომ Network-ში გამოჩნდეს)
  addToCart(product: any): void {
    const body = {
      productId: product.id,
      quantity: 1
    };

    this.http.post('https://restaurant.stepprojects.ge/api/Baskets/AddToBasket', body).subscribe({
      next: () => {
        this.cart.push(product);
        console.log('Product added to basket on server');
      },
      error: (err) => {
        console.error('API Error:', err);
        // თუ API-ზე პრობლემაა, მაინც დავამატოთ ლოკალურად სატესტოდ
        this.cart.push(product);
      }
    });
  }

  // კალათიდან წაშლა
  removeFromCart(index: number): void {
    this.cart.splice(index, 1);
  }

  // ჯამური ფასის დათვლა
  getTotalPrice(): number {
    return this.cart.reduce((sum, item) => sum + item.price, 0);
  }

  // ფილტრის გამოყენება (სლაიდერისთვის)
  applyFilter(): void {
    const url = `https://restaurant.stepprojects.ge/api/Products/GetFiltered?spiciness=${this.spicinessValue}`;
    this.productService.getProductsCustomUrl(url).subscribe((res: any) => {
      this.products = res;
    });
  }
}