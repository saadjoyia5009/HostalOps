// PATTERN: Iterator | CATEGORY: Behavioral | ROLE: Sequential Composite Tree Traversal

export class VacantBedIterator {
  constructor(hostelTree) {
    this.beds = [];
    this.currentIndex = 0;
    this._flattenVacantBeds(hostelTree);
  }

  _flattenVacantBeds(node) {
    if (!node) return;
    if (node.isVacant !== undefined) {
      if (node.isVacant) {
        this.beds.push(node);
      }
    } else if (node.children) {
      node.children.forEach((child) => this._flattenVacantBeds(child));
    }
  }

  hasNext() {
    return this.currentIndex < this.beds.length;
  }

  next() {
    if (!this.hasNext()) {
      return { value: undefined, done: true };
    }
    const value = this.beds[this.currentIndex++];
    return { value, done: false, index: this.currentIndex, total: this.beds.length };
  }

  current() {
    return this.currentIndex > 0 ? this.beds[this.currentIndex - 1] : null;
  }

  reset() {
    this.currentIndex = 0;
  }

  // Support JavaScript native for...of looping via Symbol.iterator
  [Symbol.iterator]() {
    let index = 0;
    const beds = this.beds;
    return {
      next() {
        if (index < beds.length) {
          return { value: beds[index++], done: false };
        }
        return { done: true };
      },
    };
  }
}
