<?php

declare(strict_types=1);

use App\Models\User;

it('filters invoices by invoice number', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices'));

    $page->type('[data-test="invoice-search"]', 'inv-00232')
        ->assertSee('INV-00232')
        ->assertDontSee('INV-00006')
        ->assertSee('1–1 of 1')
        ->assertNoJavaScriptErrors();
});

it('shows an empty state when no invoice number matches', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices'));

    $page->type('[data-test="invoice-search"]', 'INV-99999')
        ->assertSee('No invoices match these filters.')
        ->assertNoJavaScriptErrors();
});

it('clears the invoice number search with the other filters', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices'));

    $page->type('[data-test="invoice-search"]', 'INV-00232')
        ->click('Clear filters')
        ->assertValue('[data-test="invoice-search"]', '')
        ->assertSee('1–50 of 236')
        ->assertNoJavaScriptErrors();
});

it('keeps the filters in the url across a reload', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices'));

    $page->type('[data-test="invoice-search"]', 'inv-0023')
        ->click('All statuses')
        ->click('[role="menuitemradio"]:has-text("Overdue")')
        ->wait(0.5)
        ->assertQueryStringHas('invoice', 'inv-0023')
        ->assertQueryStringHas('status', 'overdue')
        ->refresh()
        ->assertValue('[data-test="invoice-search"]', 'inv-0023')
        ->assertSee('INV-00232')
        ->assertSee('1–1 of 1')
        ->assertNoJavaScriptErrors();
});

it('applies the filters from the url', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices', ['status' => 'paid', 'customer' => 'Lattice Health']));

    $page->assertSee('1–4 of 4')
        ->assertDontSee('Overdue')
        ->assertNoJavaScriptErrors();
});

it('ignores filter values from the url that the page does not offer', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices', ['status' => 'bogus', 'customer' => 'Nobody', 'sort' => 'nope', 'page' => '-3']));

    $page->assertSee('1–50 of 236')
        ->assertNoJavaScriptErrors();
});

it('removes the filters from the url when they are cleared', function (): void {
    $this->actingAs(User::factory()->create());

    $page = visit(route('invoices', ['invoice' => 'INV-00232', 'status' => 'overdue']));

    $page->click('Clear filters')
        ->wait(0.5)
        ->assertQueryStringMissing('invoice')
        ->assertQueryStringMissing('status')
        ->assertNoJavaScriptErrors();
});
