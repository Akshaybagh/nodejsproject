import { Component, OnInit } from '@angular/core';
import { Employee, EmployeeService } from '../../services/employee';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-employee-list',
  imports: [CommonModule,RouterModule],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {
employees: Employee[] = [];

  constructor(private empService: EmployeeService) {}

  ngOnInit(): void {
    this.empService.getEmployees().subscribe({
      next: (data) => (this.employees = data),
      error: (err) => console.error(err)
    });
  }

  delete(id: number): void {
    this.empService.deleteEmployee(id).subscribe({
      next: () => {
        this.employees = this.employees.filter(e => e.id !== id);
      },
      error: (err) => console.error(err)
    });
  }
}
