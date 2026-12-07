import {
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Code,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Row,
  Stack,
  Table,
  Text,
  useCanvasState,
  useHostTheme,
} from "cursor/canvas";

type Node = ReturnType<typeof Code> | string;

type Level = "Początkujący" | "Średniozaawansowany" | "Zaawansowany" | "Ekspert";
const LEVELS: Level[] = ["Początkujący", "Średniozaawansowany", "Zaawansowany", "Ekspert"];
type Subject = "Box" | "Rc / Weak" | "Arc i wątki" | "Komórki (Cell)" | "Cow" | "Traity i własne";
const SUBJECTS: Subject[] = ["Box", "Rc / Weak", "Arc i wątki", "Komórki (Cell)", "Cow", "Traity i własne"];

type Block = { file?: string; code: string };
type Topic = {
  id: string;
  level: Level;
  subject: Subject;
  title: string;
  summary: string;
  blocks: Block[];
  points: string[];
  pitfall?: string;
  cpp?: string;
};

const TOPICS: Topic[] = [
  // ================= POCZĄTKUJĄCY =================
  {
    id: "b1",
    level: "Początkujący",
    subject: "Traity i własne",
    title: "Czym jest smart pointer?",
    summary:
      "Smart pointer to struktura, która zachowuje się jak wskaźnik (implementuje `Deref`) i coś robi, gdy znika (implementuje `Drop`). W przeciwieństwie do referencji `&T` zwykle POSIADA dane, na które wskazuje.",
    blocks: [
      {
        code: `let x = 5;
let r: &i32 = &x;              // referencja: pożycza, nic nie posiada
let b: Box<i32> = Box::new(5); // smart pointer: posiada wartość na stercie

assert_eq!(*r, 5);             // dereferencja referencji
assert_eq!(*b, 5);             // dereferencja Boxa: działa dzięki Deref
// koniec zakresu: b zwalnia pamięć sterty (Drop), r nic nie robi

// Znane już smart pointery:
let s: String = String::from("tekst"); // posiada bufor UTF-8
let v: Vec<i32> = vec![1, 2, 3];       // posiada tablicę na stercie`,
      },
    ],
    points: [
      "Najważniejsze: `Box<T>` (jeden właściciel), `Rc<T>` (wielu właścicieli), `Arc<T>` (wielu, między wątkami).",
      "`RefCell<T>`, `Cell<T>`, `Mutex<T>` to nie wskaźniki, ale kontenery „wewnętrznej mutowalności” — zwykle używane razem z nimi.",
      "`String` i `Vec<T>` też są smart pointerami: posiadają dane i zwalniają je w `Drop`.",
    ],
    cpp: "Ta sama idea co w C++: obiekt z przeciążonym `operator*` / `operator->` i destruktorem (RAII). `Deref` ≈ `operator*`, `Drop` ≈ destruktor.",
  },
  {
    id: "b2",
    level: "Początkujący",
    subject: "Box",
    title: "`Box<T>`: wartość na stercie z jednym właścicielem",
    summary:
      "`Box::new(x)` przenosi wartość na stertę, a na stosie zostaje tylko wskaźnik (8 bajtów). Używasz go, gdy rozmiar typu nie jest znany w czasie kompilacji, gdy dane są duże albo gdy potrzebujesz obiektu cechy.",
    blocks: [
      {
        code: `// 1. Typy rekurencyjne — bez Boxa rozmiar byłby nieskończony
enum List {
    Cons(i32, Box<List>),
    Nil,
}
use List::{Cons, Nil};
let list = Cons(1, Box::new(Cons(2, Box::new(Nil))));

// enum Bad { Cons(i32, Bad), Nil }  // error[E0072]: recursive type has infinite size`,
      },
      {
        code: `// 2. Duże dane: przeniesienie Boxa kopiuje tylko 8 bajtów
let big = Box::new([0u8; 1_000_000]);
let moved = big;                  // tani move wskaźnika

// 3. Obiekt cechy: różne typy za jednym interfejsem
let shapes: Vec<Box<dyn std::fmt::Debug>> = vec![
    Box::new(1),
    Box::new("tekst"),
    Box::new(vec![1, 2]),
];

// Box zachowuje się jak zwykła wartość
let mut b = Box::new(10);
*b += 1;                          // mutacja przez &mut, bez magii`,
      },
    ],
    points: [
      "`Box<T>` ma dokładnie jednego właściciela — reguły własności działają jak dla `T`.",
      "Zero narzutu w czasie działania poza alokacją: brak liczników i sprawdzeń.",
    ],
    cpp: "Odpowiednik `std::unique_ptr<T>` / `std::make_unique`. Różnica: `Box` nigdy nie jest null, a użycie po przeniesieniu (`std::move`) to błąd kompilacji, nie UB.",
  },
  {
    id: "b3",
    level: "Początkujący",
    subject: "Traity i własne",
    title: "`Deref` i automatyczna dereferencja",
    summary:
      "Trait `Deref` pozwala używać `*x` na smart pointerze. Kompilator sam wstawia dereferencje przy wywołaniach metod i konwertuje `&Box<T>` → `&T`, `&String` → `&str`, `&Vec<T>` → `&[T]` (deref coercion).",
    blocks: [
      {
        code: `fn hello(name: &str) { println!("Cześć, {name}!"); }

let b: Box<String> = Box::new(String::from("Ala"));
hello(&b);              // &Box<String> -> &String -> &str (automatycznie)
println!("{}", b.len()); // b.len() == (*b).len() == (**b).len()

let rc = std::rc::Rc::new(vec![1, 2, 3]);
let first = rc[0];       // indeksowanie przez Rc -> Vec
let sum: i32 = rc.iter().sum();`,
      },
    ],
    points: [
      "`*b` dla `Box<T>` daje `T`; kompilator przepisuje to na `*(b.deref())`.",
      "`DerefMut` daje to samo dla `&mut` — mają go `Box`, `Vec`, `String`, ale NIE `Rc` ani `Arc`.",
    ],
    cpp: "W C++ `operator->` łańcuchuje się automatycznie podobnie. Rust nie ma operatora `->` — kropka `.` sama dereferuje tyle razy, ile trzeba.",
  },
  {
    id: "b4",
    level: "Początkujący",
    subject: "Traity i własne",
    title: "`Drop` i RAII: sprzątanie automatyczne",
    summary:
      "Gdy właściciel wychodzi z zakresu, Rust wywołuje `drop`. Zmienne lokalne są niszczone w odwrotnej kolejności deklaracji. Wcześniejsze zwolnienie: `std::mem::drop(x)` (lub po prostu `drop(x)`).",
    blocks: [
      {
        code: `struct Zasob(&'static str);

impl Drop for Zasob {
    fn drop(&mut self) {
        println!("zwalniam {}", self.0);
    }
}

fn main() {
    let a = Zasob("a");
    let b = Zasob("b");
    {
        let c = Zasob("c");
    }                       // "zwalniam c"
    drop(a);                // "zwalniam a" — wcześniej niż koniec zakresu
    // a.drop();            // error[E0040]: explicit destructor calls not allowed
}                           // "zwalniam b"`,
      },
    ],
    points: [
      "RAII: pliki, gniazda, blokady (`MutexGuard`) i pamięć są zwalniane deterministycznie, bez garbage collectora.",
      "Pola struktury są niszczone w kolejności deklaracji, po wywołaniu `drop` samej struktury.",
    ],
    cpp: "Identyczny model jak destruktory w C++ (też odwrotna kolejność). Różnica: pola w C++ niszczone są w odwrotnej kolejności deklaracji, w Rust — w kolejności deklaracji.",
  },
  {
    id: "b5",
    level: "Początkujący",
    subject: "Rc / Weak",
    title: "`Rc<T>`: współdzielona własność w jednym wątku",
    summary:
      "`Rc` (reference counted) pozwala, by wielu właścicieli posiadało tę samą wartość. `Rc::clone` nie kopiuje danych, tylko zwiększa licznik. Wartość znika, gdy licznik spadnie do zera.",
    blocks: [
      {
        code: `use std::rc::Rc;

let a = Rc::new(String::from("wspólne"));
println!("{}", Rc::strong_count(&a));   // 1

let b = Rc::clone(&a);                  // licznik +1, dane NIE są kopiowane
{
    let c = Rc::clone(&a);
    println!("{}", Rc::strong_count(&a)); // 3
}                                       // c znika: licznik -1
println!("{}", Rc::strong_count(&a));   // 2

// Rc daje tylko odczyt:
// a.push_str("!");                     // error[E0596]: cannot borrow data in an Rc as mutable`,
      },
    ],
    points: [
      "Konwencja: pisz `Rc::clone(&a)` zamiast `a.clone()`, żeby było widać, że to tani klon licznika.",
      "`Rc` NIE jest `Send` — nie da się go przekazać do innego wątku (do tego służy `Arc`).",
      "Zobacz wizualizację „Liczniki Rc/Weak” powyżej, aby prześledzić liczniki krok po kroku.",
    ],
    cpp: "Jak `std::shared_ptr`, ale z nieatomowym licznikiem (szybszy) i bez niejawnego kopiowania: zwiększenie licznika wymaga jawnego `Rc::clone`.",
  },

  // ================= ŚREDNIOZAAWANSOWANY =================
  {
    id: "i1",
    level: "Średniozaawansowany",
    subject: "Komórki (Cell)",
    title: "Wewnętrzna mutowalność: `Cell<T>` i `RefCell<T>`",
    summary:
      "Czasem trzeba zmienić dane mając tylko `&T`. `Cell` podmienia całe wartości (dla typów `Copy`). `RefCell` wydaje pożyczki `borrow()` / `borrow_mut()` i sprawdza reguły pożyczania W CZASIE DZIAŁANIA.",
    blocks: [
      {
        code: `use std::cell::{Cell, RefCell};

struct Licznik { wywolania: Cell<u32> }
impl Licznik {
    fn ping(&self) {                       // tylko &self!
        self.wywolania.set(self.wywolania.get() + 1);
    }
}

let log = RefCell::new(Vec::new());
log.borrow_mut().push("start");            // RefMut<Vec<&str>>
println!("{}", log.borrow().len());        // Ref<Vec<&str>>`,
      },
      {
        code: `let c = RefCell::new(5);

let r1 = c.borrow();
let r2 = c.borrow();                       // OK: wiele odczytów
// let w = c.borrow_mut();                 // PANIC: already borrowed
drop(r1); drop(r2);

let w = c.borrow_mut();                    // OK: brak innych pożyczek
// let r = c.borrow();                     // PANIC: already mutably borrowed

// Bez paniki:
let proba = c.try_borrow();                // Err(BorrowError)`,
      },
    ],
    points: [
      "Te same reguły co w borrow checkerze (wiele `&` ALBO jedno `&mut`), ale błąd to panika zamiast błędu kompilacji.",
      "Wypróbuj wizualizację „Licznik pożyczeń RefCell” powyżej.",
      "`Cell` i `RefCell` nie są `Sync` — tylko dla jednego wątku.",
    ],
    pitfall:
      "Strażnik `Ref` / `RefMut` żyje do końca wyrażenia lub zakresu. `if let Some(x) = cell.borrow().get(0) { cell.borrow_mut()... }` panikuje, bo pożyczka z warunku wciąż trwa w bloku.",
    cpp: "Najbliższy odpowiednik to pole `mutable` w C++ — ale `mutable` nie sprawdza niczego. `RefCell` zachowuje regułę „wielu czytelników albo jeden pisarz”.",
  },
  {
    id: "i2",
    level: "Średniozaawansowany",
    subject: "Rc / Weak",
    title: "Wzorzec `Rc<RefCell<T>>`: współdzielone i mutowalne",
    summary:
      "`Rc` daje wielu właścicieli, `RefCell` daje mutację przez `&`. Razem pozwalają wielu częściom programu zmieniać te same dane (w jednym wątku).",
    blocks: [
      {
        code: `use std::{cell::RefCell, rc::Rc};

#[derive(Debug)]
struct Konto { saldo: i64 }

let konto = Rc::new(RefCell::new(Konto { saldo: 100 }));

let karta = Rc::clone(&konto);
let przelew = Rc::clone(&konto);

karta.borrow_mut().saldo -= 30;
przelew.borrow_mut().saldo += 50;

println!("{:?}", konto.borrow());           // Konto { saldo: 120 }
println!("{}", Rc::strong_count(&konto));   // 3`,
      },
    ],
    points: [
      "Dla typów `Copy` lżejsza wersja to `Rc<Cell<T>>`.",
      "Wersja wielowątkowa tego wzorca: `Arc<Mutex<T>>` lub `Arc<RwLock<T>>`.",
      "Nadużywanie `Rc<RefCell<…>>` to często znak, że warto przemyśleć strukturę danych (np. indeksy w `Vec`).",
    ],
    cpp: "W C++ wystarczy `std::shared_ptr<T>` — każdy właściciel może pisać. Rust rozdziela te dwie rzeczy, więc współdzielona mutacja jest widoczna w typie.",
  },
  {
    id: "i3",
    level: "Średniozaawansowany",
    subject: "Rc / Weak",
    title: "`Weak<T>`: zrywanie cykli i wskaźniki do rodzica",
    summary:
      "Cykl silnych `Rc` nigdy nie spadnie do zera — to wyciek pamięci. `Weak` to nie-posiadająca referencja: nie podtrzymuje wartości przy życiu. `upgrade()` zwraca `Option<Rc<T>>`.",
    blocks: [
      {
        code: `use std::{cell::RefCell, rc::{Rc, Weak}};

struct Wezel {
    wartosc: i32,
    rodzic: RefCell<Weak<Wezel>>,         // słaby: dziecko nie posiada rodzica
    dzieci: RefCell<Vec<Rc<Wezel>>>,      // silne: rodzic posiada dzieci
}

let lisc = Rc::new(Wezel { wartosc: 3, rodzic: RefCell::new(Weak::new()), dzieci: RefCell::new(vec![]) });
let galaz = Rc::new(Wezel { wartosc: 5, rodzic: RefCell::new(Weak::new()), dzieci: RefCell::new(vec![Rc::clone(&lisc)]) });

*lisc.rodzic.borrow_mut() = Rc::downgrade(&galaz);

if let Some(r) = lisc.rodzic.borrow().upgrade() {
    println!("rodzic liścia = {}", r.wartosc);   // 5
}
println!("{} {}", Rc::strong_count(&galaz), Rc::weak_count(&galaz));  // 1 1`,
      },
    ],
    points: [
      "Zasada: kierunek „posiadania” (rodzic → dziecko) silny, kierunek „wstecz” (dziecko → rodzic) słaby.",
      "Typowe zastosowania `Weak`: drzewa z rodzicem, cache, obserwatorzy (observer pattern).",
      "Więcej realnych przykładów w sekcji „Weak w praktyce” poniżej.",
    ],
    pitfall:
      "Wycieki pamięci są w Rust „bezpieczne” — kompilator ich nie wykryje. Cykl `Rc` ↔ `Rc` po prostu nigdy nie zostanie zwolniony.",
    cpp: "Praktycznie 1:1 z `std::weak_ptr`: `lock()` ≈ `upgrade()`, `expired()` ≈ `strong_count() == 0`. Cykle `shared_ptr` wyciekają tak samo.",
  },
  {
    id: "i6",
    level: "Średniozaawansowany",
    subject: "Rc / Weak",
    title: "Kiedy sięgnąć po `Weak`? Reguła „kto kogo posiada”",
    summary:
      "Narysuj strzałki „posiada” między obiektami. Jeśli tworzą cykl albo obiekt ma tylko OBSERWOWAĆ inny (nie decydować o jego życiu), ta strzałka powinna być `Weak`.",
    blocks: [
      {
        code: `// Silne (Rc/Arc):  właściciel -> to, za czego życie odpowiada
// Słabe (Weak):     obserwator -> to, co tylko „zna”

// rodzic   --Rc-->   dziecko       dziecko --Weak--> rodzic
// wydawca  --Weak--> subskrybent   (subskrybent sam decyduje, kiedy zniknąć)
// cache    --Weak--> zasób         (cache nie podtrzymuje nieużywanych zasobów)
// callback --Weak--> okno          (domknięcie nie trzyma okna przy życiu)
// wątek    --Weak--> serwis        (wątek kończy pracę, gdy serwis zniknie)
// obiekt   --Weak--> sam siebie    (Rc::new_cyclic ≈ shared_from_this)

let w: Weak<Wezel> = Rc::downgrade(&rc);   // utworzenie
let opt: Option<Rc<Wezel>> = w.upgrade();  // jedyny sposób na dostęp`,
      },
    ],
    points: [
      "`Weak` nie implementuje `Deref` — nie da się go odczytać bez `upgrade()`. To celowe: wartość mogła już zniknąć.",
      "`Weak::new()` nie alokuje i `upgrade()` zawsze zwraca `None` — dobra wartość początkowa pola.",
      "Nie trzymaj wyniku `upgrade()` dłużej niż trzeba, bo na ten czas przywraca silną własność.",
    ],
    cpp: "Te same zastosowania co `std::weak_ptr` (obserwatory, cache, back-pointery) i `std::enable_shared_from_this` (tu: `Rc::new_cyclic`).",
  },
  {
    id: "i7",
    level: "Średniozaawansowany",
    subject: "Cow",
    title: "`Cow<'a, B>`: pożycz, a kopiuj tylko gdy trzeba",
    summary:
      "`std::borrow::Cow` (clone-on-write) to enum: `Borrowed(&'a B)` albo `Owned(B::Owned)`. Funkcja może zwrócić pożyczone dane bez alokacji, a własną kopię tylko wtedy, gdy musiała je zmienić.",
    blocks: [
      {
        code: `use std::borrow::Cow;

fn usun_spacje(s: &str) -> Cow<str> {
    if s.contains(' ') {
        Cow::Owned(s.replace(' ', ""))   // alokacja tylko gdy trzeba
    } else {
        Cow::Borrowed(s)                 // zero kopii
    }
}

let a = usun_spacje("bez_spacji");   // Borrowed
let b = usun_spacje("ze spacją");    // Owned("zespacją")
println!("{} {}", a.len(), b);       // Cow<str> działa jak &str (Deref)`,
      },
    ],
    points: [
      "`Cow<str>` = `&str` albo `String`; `Cow<[T]>` = `&[T]` albo `Vec<T>`; `Cow<Path>` = `&Path` albo `PathBuf`.",
      "Opłaca się, gdy zmiana jest rzadka (escapowanie, normalizacja, poprawianie danych wejściowych).",
      "Pełne przykłady w sekcji „Wzorzec Cow” poniżej.",
    ],
    cpp: "Brak odpowiednika w bibliotece standardowej. Najbliżej: `std::variant<std::string_view, std::string>` — ale bez sprawdzania czasu życia `string_view`.",
  },
  {
    id: "i4",
    level: "Średniozaawansowany",
    subject: "Arc i wątki",
    title: "`Arc<T>` i `Arc<Mutex<T>>` między wątkami",
    summary:
      "`Arc` (atomic reference counted) to `Rc` z atomowym licznikiem — bezpieczny między wątkami. Do mutacji dodaj `Mutex` lub `RwLock`, które dają dostęp `&mut` przez strażnika blokady.",
    blocks: [
      {
        code: `use std::sync::{Arc, Mutex};
use std::thread;

let licznik = Arc::new(Mutex::new(0));
let mut uchwyty = vec![];

for _ in 0..8 {
    let licznik = Arc::clone(&licznik);
    uchwyty.push(thread::spawn(move || {
        let mut n = licznik.lock().unwrap();   // MutexGuard<i32>
        *n += 1;
    }));                                       // guard zwolniony -> unlock
}
for u in uchwyty { u.join().unwrap(); }
println!("{}", *licznik.lock().unwrap());    // 8`,
      },
      {
        code: `use std::rc::Rc;
let rc = Rc::new(5);
// thread::spawn(move || println!("{rc}"));
// error[E0277]: Rc<i32> cannot be sent between threads safely

use std::sync::RwLock;
let config = Arc::new(RwLock::new(String::from("v1")));
{
    let r1 = config.read().unwrap();     // wielu czytelników naraz
    let r2 = config.read().unwrap();
}
config.write().unwrap().push_str("+");   // jeden pisarz`,
      },
    ],
    points: [
      "`Arc<T>` jest `Send + Sync` tylko gdy `T: Send + Sync`.",
      "`Mutex` jest ogólny i prosty; `RwLock` opłaca się przy dużo częstszych odczytach niż zapisach.",
      "Dla pojedynczych liczb użyj atomików: `Arc<AtomicUsize>` — bez blokady.",
    ],
    cpp: "W C++ `std::mutex` leży OBOK danych i łatwo zapomnieć o blokadzie. W Rust `Mutex<T>` POSIADA dane — bez `lock()` nie da się do nich dotrzeć.",
  },
  {
    id: "i5",
    level: "Średniozaawansowany",
    subject: "Box",
    title: "`Box<dyn Trait>`: obiekty cech i dynamiczne wywołania",
    summary:
      "`Box<dyn Trait>` przechowuje dowolny typ implementujący cechę. Wskaźnik jest „gruby”: adres danych + adres tablicy wirtualnej (vtable) z metodami, rozmiarem i destruktorem.",
    blocks: [
      {
        code: `trait Ksztalt { fn pole(&self) -> f64; }

struct Kolo(f64);
struct Kwadrat(f64);
impl Ksztalt for Kolo { fn pole(&self) -> f64 { 3.14 * self.0 * self.0 } }
impl Ksztalt for Kwadrat { fn pole(&self) -> f64 { self.0 * self.0 } }

let figury: Vec<Box<dyn Ksztalt>> = vec![Box::new(Kolo(1.0)), Box::new(Kwadrat(2.0))];
let suma: f64 = figury.iter().map(|f| f.pole()).sum();   // wywołanie przez vtable

// Fabryka zwracająca różne typy:
fn utworz(nazwa: &str) -> Box<dyn Ksztalt> {
    match nazwa {
        "kolo" => Box::new(Kolo(1.0)),
        _ => Box::new(Kwadrat(1.0)),
    }
}

// Błędy dowolnego typu:
fn uruchom() -> Result<(), Box<dyn std::error::Error>> {
    let n: i32 = "42".parse()?;   // ParseIntError -> Box<dyn Error>
    Ok(())
}`,
      },
    ],
    points: [
      "Alternatywa bez alokacji: generyki (`impl Ksztalt`) — szybsze, ale jeden typ na raz.",
      "`Box<dyn Trait>` domyślnie oznacza `Box<dyn Trait + 'static>`.",
      "`Rc<dyn Trait>` i `Arc<dyn Trait>` też działają — współdzielone obiekty cech.",
    ],
    cpp: "Jak `std::unique_ptr<Base>` z metodami `virtual`, ale vtable jest w WSKAŹNIKU (gruby wskaźnik), a nie w obiekcie (vptr). Nie trzeba pamiętać o `virtual ~Base()` — destruktor zawsze jest w vtable.",
  },

  // ================= ZAAWANSOWANY =================
  {
    id: "a1",
    level: "Zaawansowany",
    subject: "Arc i wątki",
    title: "Strażnicy blokad: zakres, zatrucie, zakleszczenia",
    summary:
      "`lock()` zwraca `MutexGuard`, który odblokowuje mutex w `Drop`. Długo żyjący strażnik = długo trzymana blokada. Panika z trzymaną blokadą „zatruwa” mutex.",
    blocks: [
      {
        code: `use std::sync::{Arc, Mutex};
let dane = Arc::new(Mutex::new(vec![1, 2, 3]));

// ŹLE: guard żyje przez całą pętlę i powolną operację
// let v = dane.lock().unwrap();
// for x in v.iter() { wolne_io(*x); }

// DOBRZE: skopiuj potrzebne dane i zwolnij blokadę szybko
let kopia = dane.lock().unwrap().clone();   // guard ginie na końcu instrukcji
for x in kopia { /* wolne_io(x) */ }

// Zatrucie (poisoning): wątek spanikował trzymając blokadę
let wynik = dane.lock();
let v = match wynik {
    Ok(g) => g,
    Err(zatruty) => zatruty.into_inner(),     // odzyskaj dane świadomie
};`,
      },
      {
        code: `// Zakleszczenie (deadlock): dwie blokady w różnej kolejności
let a = Arc::new(Mutex::new(0));
let b = Arc::new(Mutex::new(0));
// wątek 1: a.lock() potem b.lock()
// wątek 2: b.lock() potem a.lock()   -> oba czekają w nieskończoność

// Zasady:
// 1. Zawsze ta sama kolejność blokowania
// 2. Nie wywołuj nieznanego kodu (callbacków) trzymając blokadę
// 3. Ten sam wątek: lock() dwa razy na tym samym Mutex = deadlock`,
      },
    ],
    points: [
      "Rust chroni przed wyścigami danych (data races), ale NIE przed zakleszczeniami.",
      "Crate `parking_lot` ma szybsze Mutex/RwLock bez zatruwania.",
    ],
    cpp: "`MutexGuard` ≈ `std::lock_guard` / `std::unique_lock`. C++ nie ma zatruwania; deadlocki grożą w obu językach tak samo.",
  },
  {
    id: "a2",
    level: "Zaawansowany",
    subject: "Komórki (Cell)",
    title: "Leniwa inicjalizacja: `OnceCell`, `OnceLock`, `LazyLock`",
    summary:
      "Komórki „zapisz raz” inicjalizują wartość przy pierwszym użyciu, a potem dają tylko `&T`. Idealne do globalnej konfiguracji, wyrażeń regularnych, cache.",
    blocks: [
      {
        code: `use std::sync::{LazyLock, OnceLock};
use std::collections::HashMap;

// Globalna, leniwie liczona wartość (Rust 1.80+)
static KODY: LazyLock<HashMap<&str, u16>> = LazyLock::new(|| {
    println!("inicjalizacja tylko raz");
    HashMap::from([("ok", 200), ("brak", 404)])
});

// Ustawiana raz w czasie działania
static KONFIG: OnceLock<String> = OnceLock::new();

fn main() {
    KONFIG.set(String::from("prod")).unwrap();
    // KONFIG.set(...) drugi raz -> Err
    println!("{} {}", KODY["ok"], KONFIG.get().unwrap());
}

// Wersja jednowątkowa w strukturze:
use std::cell::OnceCell;
struct Doc { tekst: String, slowa: OnceCell<usize> }
impl Doc {
    fn liczba_slow(&self) -> usize {
        *self.slowa.get_or_init(|| self.tekst.split_whitespace().count())
    }
}`,
      },
    ],
    points: [
      "`OnceCell` / `LazyCell` — jeden wątek; `OnceLock` / `LazyLock` — bezpieczne dla wielu wątków.",
      "Zastępują popularne kiedyś crate'y `lazy_static` i `once_cell`.",
    ],
    cpp: "`LazyLock` ≈ statyczna zmienna lokalna funkcji w C++11 (tzw. magic statics), `OnceLock` ≈ `std::call_once` + `std::once_flag`.",
  },
  {
    id: "a3",
    level: "Zaawansowany",
    subject: "Rc / Weak",
    title: "API liczników: `make_mut`, `get_mut`, `try_unwrap`, `ptr_eq`",
    summary:
      "`Rc` i `Arc` mają metody, które wykorzystują wiedzę o liczniku: mutację bez kopiowania, gdy jesteś jedynym właścicielem, i klonowanie przy zapisie (copy-on-write), gdy nie jesteś.",
    blocks: [
      {
        code: `use std::rc::Rc;

let mut a = Rc::new(vec![1, 2, 3]);
Rc::make_mut(&mut a).push(4);        // jedyny właściciel: mutacja w miejscu

let b = Rc::clone(&a);
Rc::make_mut(&mut a).push(5);        // współdzielone: najpierw klon danych (CoW)
assert_eq!(*a, vec![1, 2, 3, 4, 5]);
assert_eq!(*b, vec![1, 2, 3, 4]);    // b widzi starą wersję

assert!(Rc::get_mut(&mut a).is_some());   // Some tylko gdy licznik == 1
assert!(!Rc::ptr_eq(&a, &b));             // czy to ta sama alokacja?

let tylko_ja = Rc::new(String::from("x"));
let s: String = Rc::try_unwrap(tylko_ja).unwrap();   // odzyskaj T bez klonowania
// Rc::into_inner(rc) -> Option<T>: wygodniejsze przy wielu wątkach (Arc)`,
      },
    ],
    points: [
      "`make_mut` wymaga `T: Clone` — to wbudowany copy-on-write dla danych WSPÓŁDZIELONYCH (por. `Cow` dla danych POŻYCZONYCH).",
      "`Rc<str>` / `Arc<str>` / `Arc<[T]>` to tanie, niezmienne, współdzielone łańcuchy i tablice.",
    ],
    cpp: "`shared_ptr::use_count() == 1` jest w C++ tylko podpowiedzią (wyścig między wątkami). W Rust `get_mut` / `make_mut` wymagają `&mut`, więc wynik jest wiarygodny.",
  },
  {
    id: "a6",
    level: "Zaawansowany",
    subject: "Cow",
    title: "`Cow` w API: `to_mut`, `into_owned` i pola struktur",
    summary:
      "`to_mut()` daje `&mut` do danych — przy pierwszym wywołaniu na `Borrowed` klonuje je i zamienia wariant na `Owned`. `into_owned()` wyjmuje własną wartość. W strukturach `Cow<'a, str>` pozwala trzymać pożyczony LUB własny tekst.",
    blocks: [
      {
        code: `use std::borrow::Cow;

fn abs_all(dane: &mut Cow<[i32]>) {
    for i in 0..dane.len() {
        if dane[i] < 0 {
            dane.to_mut()[i] = -dane[i];   // klon tylko przy pierwszej zmianie
        }
    }
}

let wejscie = [1, 2, 3];
let mut c = Cow::Borrowed(&wejscie[..]);
abs_all(&mut c);                           // brak ujemnych: nadal Borrowed

let wejscie = [1, -2, 3];
let mut c = Cow::Borrowed(&wejscie[..]);
abs_all(&mut c);                           // teraz Owned(vec![1, 2, 3])
let v: Vec<i32> = c.into_owned();          // Owned: bez dodatkowej kopii`,
      },
      {
        code: `// Komunikaty: stałe bez alokacji, dynamiczne gdy trzeba
struct Blad { opis: Cow<'static, str> }

impl Blad {
    fn brak_pliku() -> Self { Blad { opis: Cow::Borrowed("brak pliku") } }
    fn w_linii(n: u32) -> Self { Blad { opis: format!("błąd w linii {n}").into() } }
}

// std też zwraca Cow:
let s = String::from_utf8_lossy(b"ok");       // Borrowed (poprawne UTF-8)
let t = String::from_utf8_lossy(b"z\\xFF");    // Owned (podmiana na U+FFFD)
let p = std::path::Path::new("/tmp").to_string_lossy();`,
      },
    ],
    points: [
      "`Cow<'static, str>` to idiomatyczny typ dla nazw i komunikatów, które zwykle są stałymi literałami.",
      "Z serde: `#[serde(borrow)] pole: Cow<'a, str>` pozwala deserializować bez kopiowania, gdy JSON nie ma escapowania.",
    ],
    pitfall:
      "`Cow` nie jest darmowy: każdy dostęp sprawdza wariant, a typ ma rozmiar `String` (24 B). Jeśli niemal zawsze modyfikujesz dane, po prostu zwróć `String`.",
  },
  {
    id: "a4",
    level: "Zaawansowany",
    subject: "Traity i własne",
    title: "Własny smart pointer i wzorzec strażnika (guard)",
    summary:
      "Implementując `Deref`, `DerefMut` i `Drop` możesz stworzyć typ, który wygląda jak `&mut T`, a przy zniknięciu wykonuje akcję — dokładnie tak działają `MutexGuard` i `RefMut`.",
    blocks: [
      {
        code: `use std::ops::{Deref, DerefMut};

struct Transakcja<'a> {
    dane: &'a mut Vec<i32>,
    kopia: Vec<i32>,
    zatwierdzona: bool,
}

impl<'a> Transakcja<'a> {
    fn nowa(dane: &'a mut Vec<i32>) -> Self {
        let kopia = dane.clone();
        Transakcja { dane, kopia, zatwierdzona: false }
    }
    fn zatwierdz(mut self) { self.zatwierdzona = true; }
}

impl Deref for Transakcja<'_> {
    type Target = Vec<i32>;
    fn deref(&self) -> &Vec<i32> { self.dane }
}
impl DerefMut for Transakcja<'_> {
    fn deref_mut(&mut self) -> &mut Vec<i32> { self.dane }
}
impl Drop for Transakcja<'_> {
    fn drop(&mut self) {
        if !self.zatwierdzona {
            *self.dane = std::mem::take(&mut self.kopia);   // rollback
        }
    }
}

let mut v = vec![1, 2];
{
    let mut t = Transakcja::nowa(&mut v);
    t.push(3);                // DerefMut -> Vec::push
}                             // brak zatwierdzenia -> rollback
assert_eq!(v, vec![1, 2]);`,
      },
    ],
    points: [
      "Implementuj `Deref` tylko dla typów „wskaźnikowych” — nie jako sposób na dziedziczenie metod.",
      "Strażnik + `Drop` to idiomatyczny sposób na gwarantowane sprzątanie, także przy panice i `?`.",
    ],
    cpp: "To samo co „scope guard” w C++. Własny deleter `unique_ptr<T, D>` w Rust zastępujesz typem-wrapperem z `impl Drop`.",
  },
  {
    id: "a5",
    level: "Zaawansowany",
    subject: "Box",
    title: "`Pin<Box<T>>`: wartości, których nie wolno przesunąć",
    summary:
      "Niektóre typy (np. futures z `async fn`) zawierają wskaźniki do samych siebie. `Pin` gwarantuje, że wartość nie zostanie przeniesiona w pamięci. `Box::pin` to najprostszy sposób, by ją przypiąć.",
    blocks: [
      {
        code: `use std::future::Future;
use std::pin::Pin;

// Przechowywanie różnych futures w jednej kolekcji:
type Zadanie = Pin<Box<dyn Future<Output = u32> + Send>>;

fn zadania() -> Vec<Zadanie> {
    vec![
        Box::pin(async { 1 }),
        Box::pin(async { 2 }),
    ]
}

// Rekurencyjne async fn wymaga Boxa (nieskończony rozmiar future):
fn silnia(n: u64) -> Pin<Box<dyn Future<Output = u64>>> {
    Box::pin(async move {
        if n == 0 { 1 } else { n * silnia(n - 1).await }
    })
}

// Na stosie, bez alokacji:
let fut = async { 42 };
let przypiety = std::pin::pin!(fut);`,
      },
    ],
    points: [
      "Większość typów jest `Unpin` — dla nich `Pin` nic nie zmienia.",
      "W codziennym kodzie spotkasz `Pin` głównie przy ręcznej pracy z `Future` i w bibliotekach async.",
    ],
    cpp: "C++ nie potrzebuje `Pin`, bo obiekt sam decyduje o przenoszeniu (konstruktor przenoszący może poprawić wskaźniki). W Rust każdy move to kopia bajtów (memcpy), więc samoodnoszące się typy trzeba przypiąć.",
  },

  // ================= EKSPERT =================
  {
    id: "e1",
    level: "Ekspert",
    subject: "Traity i własne",
    title: "Układ w pamięci i koszt każdego wskaźnika",
    summary:
      "Każdy smart pointer to kompromis: rozmiar, alokacja, liczniki (atomowe czy nie), sprawdzenia w czasie działania. Rozmiary dla 64-bitowej platformy:",
    blocks: [
      {
        code: `use std::mem::size_of;
use std::{borrow::Cow, cell::*, rc::Rc, sync::*};

size_of::<Box<u64>>();           //  8  wskaźnik
size_of::<Option<Box<u64>>>();   //  8  None = null (optymalizacja niszy)
size_of::<Box<[u8]>>();          // 16  wskaźnik + długość
size_of::<Box<dyn Send>>();      // 16  wskaźnik + vtable
size_of::<Rc<u64>>();            //  8  na stercie: strong + weak + wartość (24 B)
size_of::<Arc<u64>>();           //  8  na stercie: atomowy strong + weak + wartość
size_of::<rc::Weak<u64>>();      //  8  ten sam wskaźnik co Rc
size_of::<Cell<u64>>();          //  8  zero narzutu
size_of::<RefCell<u64>>();       // 16  flaga pożyczeń (isize) + wartość
size_of::<Mutex<u64>>();         // 16  futex (u32) + flaga zatrucia + wartość
size_of::<Cow<str>>();           // 24  jak String (wariant zakodowany w niszy)`,
      },
    ],
    points: [
      "`Rc::clone` = zwykłe dodawanie; `Arc::clone` = operacja atomowa (droższa przy rywalizacji rdzeni).",
      "Klonowanie `Arc` w gorącej pętli bywa wąskim gardłem — przekazuj `&Arc<T>` lub `&T`, gdy nie musisz przejąć własności.",
      "Zobacz wizualizację „Układ w pamięci” powyżej.",
    ],
    cpp: "`std::shared_ptr<T>` ma 16 bajtów (wskaźnik na obiekt + na blok kontrolny); `Rc`/`Arc` mają 8, bo liczniki i wartość są zawsze w jednej alokacji.",
  },
  {
    id: "e2",
    level: "Ekspert",
    subject: "Komórki (Cell)",
    title: "`UnsafeCell`: fundament całej wewnętrznej mutowalności",
    summary:
      "Kompilator zakłada, że dane za `&T` się nie zmieniają. Jedynym legalnym wyjątkiem jest `UnsafeCell<T>` — na nim zbudowane są `Cell`, `RefCell`, `Mutex`, `RwLock`, `OnceCell` i atomiki.",
    blocks: [
      {
        code: `use std::cell::UnsafeCell;

// Uproszczony Cell<T>:
pub struct MojaKomorka<T> { wartosc: UnsafeCell<T> }

impl<T: Copy> MojaKomorka<T> {
    pub fn new(v: T) -> Self { Self { wartosc: UnsafeCell::new(v) } }
    pub fn get(&self) -> T { unsafe { *self.wartosc.get() } }
    pub fn set(&self, v: T) {
        // SAFETY: nigdy nie wydajemy referencji do środka,
        // a typ jest !Sync, więc brak równoległego dostępu.
        unsafe { *self.wartosc.get() = v; }
    }
}

// UnsafeCell<T> jest automatycznie !Sync -> MojaKomorka też.
// RefCell dodaje do tego licznik pożyczeń; Mutex — blokadę systemową.`,
      },
    ],
    points: [
      "Zmiana danych za `&T` bez `UnsafeCell` (np. przez transmute) to niezdefiniowane zachowanie (UB).",
      "`Cell` jest `Send` (jeśli `T: Send`), ale nie `Sync` — dlatego nie da się go współdzielić przez `Arc`.",
    ],
    cpp: "W C++ `const_cast` na obiekcie oryginalnie `const` to UB, a `mutable` jest zawsze dozwolone. `UnsafeCell` to rustowy, jawny odpowiednik `mutable` na poziomie typu.",
  },
  {
    id: "e3",
    level: "Ekspert",
    subject: "Box",
    title: "Surowe wskaźniki: `Box::into_raw`, `NonNull`, `leak`, FFI",
    summary:
      "Box można zamienić na surowy wskaźnik (np. dla FFI lub własnych struktur danych) i z powrotem. Odpowiedzialność za zwolnienie pamięci przechodzi wtedy na Ciebie.",
    blocks: [
      {
        code: `use std::ptr::NonNull;

let b = Box::new(String::from("dla C"));
let raw: *mut String = Box::into_raw(b);      // Rust przestaje zarządzać pamięcią
// ... przekaż raw do kodu C jako void* ...
let b = unsafe { Box::from_raw(raw) };        // przejmij z powrotem -> Drop zadziała

// Celowy „wyciek”: wartość żyje do końca programu
let stala: &'static mut Vec<u8> = Box::leak(Box::new(vec![1, 2]));

// NonNull<T>: surowy wskaźnik, który nigdy nie jest null (kowariantny)
struct MojaLista<T> {
    glowa: Option<NonNull<Wezel<T>>>,         // Option<NonNull> ma 8 bajtów
}
struct Wezel<T> { wartosc: T, nast: Option<NonNull<Wezel<T>>> }

// Rc też ma surową wersję:
let rc = std::rc::Rc::new(5);
let p = std::rc::Rc::into_raw(rc);
let rc = unsafe { std::rc::Rc::from_raw(p) };`,
      },
    ],
    points: [
      "Każde `into_raw` musi mieć dokładnie jedno pasujące `from_raw`, inaczej: wyciek albo podwójne zwolnienie.",
      "Dla list i grafów najpierw rozważ indeksy w `Vec` / arenę (`slotmap`, `typed-arena`), zanim sięgniesz po `unsafe`.",
    ],
    cpp: "`Box::into_raw` ≈ `unique_ptr::release()`, `Box::from_raw` ≈ `unique_ptr<T>(raw)`. Przy FFI z C++ pamiętaj: pamięć z `new` zwalniaj `delete` po stronie C++, a z `Box` — po stronie Rust.",
  },
  {
    id: "e4",
    level: "Ekspert",
    subject: "Traity i własne",
    title: "Subtelności `Drop`: drop check, `ManuallyDrop`, `mem::forget`",
    summary:
      "Kompilator sprawdza, czy `Drop` nie dotknie danych, które już zniknęły (drop check). Możesz też ręcznie sterować niszczeniem — np. odłożyć je albo całkiem pominąć.",
    blocks: [
      {
        code: `use std::mem::{self, ManuallyDrop};

// mem::forget: nie wywołuj Drop (bezpieczne, ale zasób wycieka)
let plik = std::fs::File::open("/dev/null").unwrap();
mem::forget(plik);                      // deskryptor nigdy nie zostanie zamknięty

// ManuallyDrop: zablokuj automatyczny Drop dla pola
struct Wlasny { bufor: ManuallyDrop<Vec<u8>> }
impl Drop for Wlasny {
    fn drop(&mut self) {
        // sam decydujesz o kolejności:
        unsafe { ManuallyDrop::drop(&mut self.bufor); }
    }
}

// mem::take / replace: wyjmij wartość z &mut, zostawiając domyślną
let mut v = vec![1, 2];
let stare = mem::take(&mut v);          // v == [], stare == [1, 2]

// Drop check: typ z Drop, który pożycza, musi przeżyć pożyczane dane
// struct Gadula<'a>(&'a String);
// impl Drop for Gadula<'_> { fn drop(&mut self) { println!("{}", self.0); } }
// let g; let s = String::new(); g = Gadula(&s);   // error: s nie żyje wystarczająco długo`,
      },
    ],
    points: [
      "Kod `unsafe` nie może zakładać, że `Drop` zostanie wywołany — `mem::forget` jest bezpieczne.",
      "Dlatego nowe API (np. `thread::scope`) używają domknięć zamiast strażników do gwarancji poprawności.",
    ],
    cpp: "`ManuallyDrop` ≈ obiekt w `union` lub placement-new bez wywołania destruktora. `mem::take` ≈ `std::exchange(x, T{})`.",
  },
  {
    id: "e5",
    level: "Ekspert",
    subject: "Arc i wątki",
    title: "Współbieżność bez blokad i alternatywy dla `Arc<Mutex<T>>`",
    summary:
      "`Arc<Mutex<T>>` jest uniwersalny, ale nie zawsze najlepszy. Zależnie od wzorca dostępu lepsze mogą być atomiki, kanały, zakresowe wątki albo podmiana całego `Arc`.",
    blocks: [
      {
        code: `use std::sync::{Arc, atomic::{AtomicU64, Ordering}, mpsc};
use std::thread;

// 1. Proste liczniki: atomiki zamiast Mutex
let trafienia = Arc::new(AtomicU64::new(0));
trafienia.fetch_add(1, Ordering::Relaxed);

// 2. Przekazywanie własności zamiast współdzielenia: kanały
let (tx, rx) = mpsc::channel::<String>();
thread::spawn(move || tx.send(String::from("gotowe")).unwrap());
println!("{}", rx.recv().unwrap());

// 3. Pożyczanie lokalnych danych bez Arc: thread::scope
let mut dane = vec![1, 2, 3];
thread::scope(|s| {
    s.spawn(|| println!("{:?}", dane));   // pożyczka, nie Arc
});
dane.push(4);

// 4. Konfiguracja czytana często, zmieniana rzadko:
//    Arc<RwLock<Arc<Config>>> albo crate arc-swap: ArcSwap<Config>
//    czytelnik klonuje Arc<Config> i pracuje bez trzymania blokady`,
      },
    ],
    points: [
      "„Nie komunikuj się przez współdzieloną pamięć; współdziel pamięć przez komunikację” — kanały często upraszczają projekt.",
      "`Ordering::Relaxed` wystarcza dla niezależnych liczników; do synchronizacji danych potrzebujesz `Acquire`/`Release`.",
    ],
    cpp: "Model pamięci atomików jest ten sam co w C++20 (`memory_order_relaxed`, `acquire`, `release`, `seq_cst`). `ArcSwap` ≈ `std::atomic<std::shared_ptr<T>>`.",
  },
];

// ---------- Kolorowanie kodu ----------
const KEYWORDS = new Set([
  "mod", "use", "pub", "as", "crate", "self", "super", "fn", "struct", "enum", "impl",
  "trait", "let", "mut", "in", "extern", "const", "static", "Self", "for", "return",
  "match", "where", "type", "move", "unsafe", "if", "else", "dyn", "while", "async", "await", "loop",
  "auto", "nullptr", "new", "delete", "class", "template", "void", "int", "mutable", "virtual",
  "override", "public", "private", "this", "typename", "using", "namespace", "bool", "true", "false",
]);
const PTR_TYPES =
  /^(Box|Rc|Arc|Weak|RefCell|Cell|Mutex|RwLock|Pin|NonNull|UnsafeCell|OnceCell|OnceLock|LazyLock|ManuallyDrop|Cow|Borrowed|Owned|ToOwned|unique_ptr|shared_ptr|weak_ptr|make_unique|make_shared|mutex|lock_guard|unique_lock|shared_mutex|atomic|optional)$/;

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

function CodeBlock({ block }: { block: Block }) {
  const theme = useHostTheme();
  const lines = block.code.split("\n");

  const renderLine = (line: string, li: number) => {
    const commentIdx = line.indexOf("//");
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const comment = commentIdx >= 0 ? line.slice(commentIdx) : "";
    const parts: Node[] = [];
    const re = /("(?:[^"\\]|\\.)*")|('[A-Za-z_][A-Za-z0-9_]*(?!'))|(#!?\[[^\]]*\]|#include.*)|([A-Za-z_][A-Za-z0-9_]*!?)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = re.exec(codePart)) !== null) {
      if (m.index > last) parts.push(codePart.slice(last, m.index));
      const tok = m[0];
      let color: string = theme.text.primary;
      if (m[1]) color = theme.text.secondary;
      else if (m[2]) color = theme.category.orange;
      else if (m[3]) color = theme.text.tertiary;
      else if (KEYWORDS.has(tok)) color = theme.accent.primary;
      else if (tok.endsWith("!")) color = theme.text.link;
      else if (PTR_TYPES.test(tok)) color = theme.category.purple;
      parts.push(
        <span key={k++} style={{ color }}>
          {tok}
        </span>,
      );
      last = m.index + tok.length;
    }
    if (last < codePart.length) parts.push(codePart.slice(last));
    if (comment) {
      const isErr = /error|PANIC|panic|deadlock|ŹLE|UB|wyścig|crash|wyciek/.test(comment);
      parts.push(
        <span key={k++} style={{ color: isErr ? theme.category.red : theme.text.tertiary, fontStyle: "italic" }}>
          {comment}
        </span>,
      );
    }
    return (
      <div key={li} style={{ minHeight: 18, whiteSpace: "pre" }}>
        {parts.length ? parts : " "}
      </div>
    );
  };

  return (
    <div
      style={{
        border: `1px solid ${theme.stroke.tertiary}`,
        borderRadius: 6,
        overflow: "hidden",
        background: theme.bg.chrome,
        minWidth: 0,
      }}
    >
      {block.file && (
        <div
          style={{
            padding: "4px 10px",
            fontSize: 11,
            color: theme.text.tertiary,
            borderBottom: `1px solid ${theme.stroke.tertiary}`,
            fontFamily: MONO,
          }}
        >
          {block.file}
        </div>
      )}
      <div
        style={{
          padding: "8px 10px",
          fontFamily: MONO,
          fontSize: 12,
          lineHeight: "18px",
          overflowX: "auto",
          color: theme.text.secondary,
        }}
      >
        {lines.map(renderLine)}
      </div>
    </div>
  );
}

function Rich({ text }: { text: string }) {
  const segs = text.split(/(`[^`]+`)/g);
  return (
    <>
      {segs.map((s, i) =>
        s.startsWith("`") && s.endsWith("`") && s.length > 1 ? (
          <Code key={i}>{s.slice(1, -1)}</Code>
        ) : (
          <span key={i}>{s}</span>
        ),
      )}
    </>
  );
}

function Bullets({ items, color }: { items: string[]; color?: string }) {
  const theme = useHostTheme();
  return (
    <Stack gap={4}>
      {items.map((p, i) => (
        <Row key={i} gap={8} align="start">
          <span style={{ color: color ?? theme.accent.primary, fontSize: 12, lineHeight: "20px" }}>—</span>
          <Text size="small">
            <Rich text={p} />
          </Text>
        </Row>
      ))}
    </Stack>
  );
}

function TopicView({ topic, index }: { topic: Topic; index: number }) {
  const theme = useHostTheme();
  const sideBySide = topic.blocks.length > 1 && topic.blocks.every((b) => b.code.split("\n").length < 22);
  return (
    <Stack gap={10}>
      <Row gap={8} align="center" wrap>
        <span style={{ fontFamily: MONO, fontSize: 12, color: theme.text.tertiary, minWidth: 22 }}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <H3 style={{ margin: 0 }}>
          <Rich text={topic.title} />
        </H3>
        <Pill size="sm">{topic.subject}</Pill>
      </Row>
      <Text tone="secondary">
        <Rich text={topic.summary} />
      </Text>
      <Grid columns={sideBySide ? 2 : 1} gap={10}>
        {topic.blocks.map((b, i) => (
          <CodeBlock key={i} block={b} />
        ))}
      </Grid>
      <Bullets items={topic.points} />
      {topic.cpp && (
        <Row gap={10} align="start" style={{ borderLeft: `2px solid ${theme.category.purple}`, paddingLeft: 10 }}>
          <span style={{ fontFamily: MONO, fontSize: 11, color: theme.category.purple, lineHeight: "20px", whiteSpace: "nowrap" }}>
            vs C++
          </span>
          <Text size="small" tone="secondary">
            <Rich text={topic.cpp} />
          </Text>
        </Row>
      )}
      {topic.pitfall && (
        <Callout tone="warning" title="Częsta pułapka">
          <Rich text={topic.pitfall} />
        </Callout>
      )}
    </Stack>
  );
}

// =====================================================================
// Wizualizacja 1: liczniki Rc / Weak krok po kroku
// =====================================================================
type Handle = { name: string; kind: "strong" | "weak" };
type RcStep = {
  line: string;
  handles: Handle[];
  strong: number;
  weak: number;
  value: "alive" | "dropped";
  alloc: "alive" | "freed";
  note: string;
  output?: string;
};

const RC_STEPS: RcStep[] = [
  {
    line: 'let a = Rc::new(String::from("dane"));',
    handles: [{ name: "a", kind: "strong" }],
    strong: 1, weak: 0, value: "alive", alloc: "alive",
    note: "Jedna alokacja na stercie zawiera liczniki i wartość. `a` to 8-bajtowy wskaźnik na stosie.",
  },
  {
    line: "let b = Rc::clone(&a);",
    handles: [{ name: "a", kind: "strong" }, { name: "b", kind: "strong" }],
    strong: 2, weak: 0, value: "alive", alloc: "alive",
    note: "`Rc::clone` NIE kopiuje Stringa — tylko zwiększa licznik silnych referencji.",
  },
  {
    line: "{ let c = Rc::clone(&a);",
    handles: [{ name: "a", kind: "strong" }, { name: "b", kind: "strong" }, { name: "c", kind: "strong" }],
    strong: 3, weak: 0, value: "alive", alloc: "alive",
    note: "Trzech właścicieli tej samej wartości.",
  },
  {
    line: "}   // c wychodzi z zakresu",
    handles: [{ name: "a", kind: "strong" }, { name: "b", kind: "strong" }],
    strong: 2, weak: 0, value: "alive", alloc: "alive",
    note: "`Drop` dla `c` zmniejsza licznik. Wartość nadal żyje, bo są inni właściciele.",
  },
  {
    line: "let w = Rc::downgrade(&a);",
    handles: [{ name: "a", kind: "strong" }, { name: "b", kind: "strong" }, { name: "w", kind: "weak" }],
    strong: 2, weak: 1, value: "alive", alloc: "alive",
    note: "`Weak` zwiększa tylko licznik słabych. Nie podtrzymuje wartości przy życiu.",
  },
  {
    line: "drop(a);",
    handles: [{ name: "b", kind: "strong" }, { name: "w", kind: "weak" }],
    strong: 1, weak: 1, value: "alive", alloc: "alive",
    note: "Został jeden silny właściciel: `b`.",
  },
  {
    line: "drop(b);",
    handles: [{ name: "w", kind: "weak" }],
    strong: 0, weak: 1, value: "dropped", alloc: "alive",
    note: "strong == 0 → String zostaje zniszczony (jego bufor zwolniony). Sama alokacja Rc zostaje, bo `w` wciąż musi móc odczytać licznik. Dokładnie tak samo działa blok kontrolny `std::shared_ptr` z `make_shared`.",
  },
  {
    line: "assert!(w.upgrade().is_none());",
    handles: [{ name: "w", kind: "weak" }],
    strong: 0, weak: 1, value: "dropped", alloc: "alive",
    note: "`upgrade()` sprawdza licznik silnych: 0, więc zwraca `None`. Brak wiszącego wskaźnika. (C++: `weak_ptr::lock()` zwraca pusty `shared_ptr`.)",
    output: "None",
  },
  {
    line: "drop(w);",
    handles: [],
    strong: 0, weak: 0, value: "dropped", alloc: "freed",
    note: "Oba liczniki są zerowe → cała alokacja (liczniki + miejsce na wartość) zostaje zwolniona.",
  },
];

function RcViz() {
  const theme = useHostTheme();
  const [step, setStep] = useCanvasState<number>("rc-step", 0);
  const s = RC_STEPS[step];

  const counter = (label: string, n: number, color: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", fontFamily: MONO, fontSize: 12, borderBottom: `1px solid ${theme.stroke.tertiary}` }}>
      <span style={{ color: theme.text.secondary }}>{label}</span>
      <span style={{ color, fontWeight: 600 }}>{n}</span>
    </div>
  );

  return (
    <Stack gap={14}>
      <Grid columns="1fr 1fr" gap={16}>
        <div
          style={{
            border: `1px solid ${theme.stroke.tertiary}`,
            borderRadius: 6,
            background: theme.bg.chrome,
            padding: "8px 0",
            fontFamily: MONO,
            fontSize: 12,
          }}
        >
          {RC_STEPS.map((st, i) => (
            <div
              key={i}
              onClick={() => setStep(i)}
              style={{
                padding: "2px 10px",
                cursor: "pointer",
                whiteSpace: "pre",
                background: i === step ? theme.fill.secondary : "transparent",
                color: i < step ? theme.text.tertiary : i === step ? theme.text.primary : theme.text.quaternary,
                borderLeft: `2px solid ${i === step ? theme.accent.primary : "transparent"}`,
              }}
            >
              {st.line}
            </div>
          ))}
        </div>

        <Grid columns="110px 1fr" gap={14} align="start">
          <Stack gap={6}>
            <Text size="small" tone="tertiary">stos</Text>
            {s.handles.length === 0 && (
              <Text size="small" tone="quaternary">(brak uchwytów)</Text>
            )}
            {s.handles.map((h) => (
              <div
                key={h.name}
                style={{
                  padding: "6px 8px",
                  borderRadius: 4,
                  fontFamily: MONO,
                  fontSize: 12,
                  border: h.kind === "weak" ? `1px dashed ${theme.category.purple}` : `1px solid ${theme.accent.primary}`,
                  color: h.kind === "weak" ? theme.category.purple : theme.accent.primary,
                }}
              >
                {h.name}: {h.kind === "weak" ? "Weak" : "Rc"} →
              </div>
            ))}
          </Stack>
          <Stack gap={6}>
            <Text size="small" tone="tertiary">sterta (alokacja Rc)</Text>
            <div
              style={{
                border: `1px ${s.alloc === "freed" ? "dashed" : "solid"} ${s.alloc === "freed" ? theme.stroke.primary : theme.stroke.secondary}`,
                borderRadius: 6,
                overflow: "hidden",
                opacity: s.alloc === "freed" ? 0.5 : 1,
              }}
            >
              {counter("strong", s.strong, s.strong > 0 ? theme.accent.primary : theme.text.quaternary)}
              {counter("weak", s.weak, s.weak > 0 ? theme.category.purple : theme.text.quaternary)}
              <div style={{ padding: "8px 10px", fontFamily: MONO, fontSize: 12 }}>
                {s.alloc === "freed" ? (
                  <span style={{ color: theme.text.quaternary }}>pamięć zwolniona</span>
                ) : s.value === "alive" ? (
                  <span style={{ color: theme.text.primary }}>wartość: String("dane")</span>
                ) : (
                  <span style={{ color: theme.category.red }}>wartość zniszczona (drop)</span>
                )}
              </div>
            </div>
            {s.output && (
              <Text size="small" tone="secondary">
                wynik upgrade(): <Code>{s.output}</Code>
              </Text>
            )}
          </Stack>
        </Grid>
      </Grid>

      <Row gap={8} align="center">
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>
          ← Wstecz
        </Button>
        <Button disabled={step === RC_STEPS.length - 1} onClick={() => setStep(Math.min(RC_STEPS.length - 1, step + 1))}>
          Dalej →
        </Button>
        <Text size="small" tone="tertiary">
          krok {step + 1} / {RC_STEPS.length} · możesz też kliknąć linię kodu
        </Text>
      </Row>
      <Callout tone={s.alloc === "freed" ? "success" : s.value === "dropped" ? "warning" : "info"}>
        <Rich text={s.note} />
      </Callout>
    </Stack>
  );
}

// =====================================================================
// Wizualizacja 2: licznik pożyczeń RefCell
// =====================================================================
type Guard = { id: number; kind: "shared" | "mut" };

function RefCellViz() {
  const theme = useHostTheme();
  const [guards, setGuards] = useCanvasState<Guard[]>("refcell-guards", []);
  const [nextId, setNextId] = useCanvasState<number>("refcell-next", 1);
  const [msg, setMsg] = useCanvasState<string>("refcell-msg", "");
  const [panicked, setPanicked] = useCanvasState<boolean>("refcell-panic", false);

  const hasMut = guards.some((g) => g.kind === "mut");
  const shared = guards.filter((g) => g.kind === "shared").length;
  const flag = hasMut ? -1 : shared;

  const borrow = () => {
    if (hasMut) {
      setPanicked(true);
      setMsg("PANIC: already mutably borrowed: BorrowError — istnieje aktywny RefMut, odczyt jest niedozwolony.");
      return;
    }
    setGuards([...guards, { id: nextId, kind: "shared" }]);
    setNextId(nextId + 1);
    setPanicked(false);
    setMsg(`borrow() → Ref #${nextId}. Flaga: ${shared} → ${shared + 1}.`);
  };
  const borrowMut = () => {
    if (guards.length > 0) {
      setPanicked(true);
      setMsg(
        hasMut
          ? "PANIC: already borrowed: BorrowMutError — istnieje już RefMut; drugi &mut jest niedozwolony."
          : `PANIC: already borrowed: BorrowMutError — aktywne odczyty (${shared}) blokują zapis.`,
      );
      return;
    }
    setGuards([{ id: nextId, kind: "mut" }]);
    setNextId(nextId + 1);
    setPanicked(false);
    setMsg(`borrow_mut() → RefMut #${nextId}. Flaga: 0 → -1 (wyłączny dostęp).`);
  };
  const dropGuard = (id: number) => {
    const g = guards.find((x) => x.id === id);
    setGuards(guards.filter((x) => x.id !== id));
    setPanicked(false);
    setMsg(`drop(${g?.kind === "mut" ? "RefMut" : "Ref"} #${id}) → strażnik zwolniony, flaga zaktualizowana.`);
  };
  const reset = () => {
    setGuards([]);
    setNextId(1);
    setMsg("");
    setPanicked(false);
  };

  return (
    <Stack gap={14}>
      <CodeBlock
        block={{
          code: `let cell = RefCell::new(vec![1, 2, 3]);
let r = cell.borrow();       // Ref<Vec<i32>>     — flaga += 1
let w = cell.borrow_mut();   // RefMut<Vec<i32>>  — wymaga flagi == 0, ustawia -1`,
        }}
      />
      <Row gap={8} wrap>
        <Button onClick={borrow}>cell.borrow()</Button>
        <Button onClick={borrowMut}>cell.borrow_mut()</Button>
        <Button variant="secondary" onClick={reset}>
          Reset
        </Button>
      </Row>

      <Grid columns="200px 1fr" gap={20} align="start">
        <div style={{ border: `1px solid ${theme.stroke.secondary}`, borderRadius: 6, overflow: "hidden" }}>
          <div style={{ padding: "5px 10px", fontSize: 11, color: theme.text.tertiary, borderBottom: `1px solid ${theme.stroke.tertiary}`, fontFamily: MONO }}>
            RefCell (16 bajtów)
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", fontFamily: MONO, fontSize: 12, borderBottom: `1px solid ${theme.stroke.tertiary}` }}>
            <span style={{ color: theme.text.secondary }}>borrow flag</span>
            <span style={{ color: flag < 0 ? theme.category.orange : flag > 0 ? theme.accent.primary : theme.text.primary, fontWeight: 600 }}>
              {flag}
            </span>
          </div>
          <div style={{ padding: "8px 10px", fontFamily: MONO, fontSize: 12, color: theme.text.primary }}>
            value: [1, 2, 3]
          </div>
          <div style={{ padding: "6px 10px", fontSize: 11, color: theme.text.tertiary }}>
            {flag === 0 ? "wolna" : flag > 0 ? `${flag} odczyt(ów)` : "zapis wyłączny"}
          </div>
        </div>
        <Stack gap={6}>
          <Text size="small" tone="tertiary">Aktywni strażnicy (kliknij, aby wywołać drop)</Text>
          {guards.length === 0 ? (
            <Text size="small" tone="quaternary">brak — można pożyczyć na odczyt lub zapis</Text>
          ) : (
            <Row gap={6} wrap>
              {guards.map((g) => (
                <div
                  key={g.id}
                  onClick={() => dropGuard(g.id)}
                  title="drop"
                  style={{
                    cursor: "pointer",
                    padding: "6px 10px",
                    borderRadius: 4,
                    fontFamily: MONO,
                    fontSize: 12,
                    background: g.kind === "mut" ? theme.category.orange : theme.accent.primary,
                    color: theme.text.onAccent,
                  }}
                >
                  {g.kind === "mut" ? "RefMut" : "Ref"} #{g.id} ✕
                </div>
              ))}
            </Row>
          )}
        </Stack>
      </Grid>

      {msg && (
        <Callout tone={panicked ? "danger" : "info"} title={panicked ? "Panika w czasie działania" : undefined}>
          {msg}
        </Callout>
      )}
      <Text size="small" tone="tertiary">
        Reguła ta sama co w kompilatorze: wiele odczytów ALBO jeden zapis. RefCell tylko przenosi sprawdzenie z czasu
        kompilacji do czasu działania — złamanie reguły kończy się paniką. W C++ pole `mutable` nie ma żadnego takiego
        sprawdzenia.
      </Text>
    </Stack>
  );
}

// =====================================================================
// Wizualizacja 3: układ w pamięci
// =====================================================================
type Field = { name: string; value: string; tone?: "accent" | "purple" | "orange" };
type LayoutCase = {
  id: string;
  name: string;
  code: string;
  stack: Field[];
  stackSize: number;
  stackNote?: string;
  heapTitle?: string;
  heap?: Field[];
  extraTitle?: string;
  extra?: Field[];
  note: string;
};

const LAYOUTS: LayoutCase[] = [
  {
    id: "box",
    name: "Box<i32>",
    code: "let b = Box::new(42);",
    stack: [{ name: "ptr", value: "→ sterta", tone: "accent" }],
    stackSize: 8,
    heapTitle: "sterta · 4 B",
    heap: [{ name: "i32", value: "42" }],
    note: "Najprostszy przypadek: jeden wskaźnik, jedna alokacja, zero liczników. Drop zwalnia stertę. Tak samo wygląda `std::unique_ptr<int>` z domyślnym deleterem.",
  },
  {
    id: "dyn",
    name: "Box<dyn Trait>",
    code: "let s: Box<dyn Display> = Box::new(3.14_f64);",
    stack: [
      { name: "data ptr", value: "→ sterta", tone: "accent" },
      { name: "vtable ptr", value: "→ vtable", tone: "purple" },
    ],
    stackSize: 16,
    heapTitle: "sterta · 8 B",
    heap: [{ name: "f64", value: "3.14" }],
    extraTitle: "vtable dla f64 as Display (w pliku binarnym)",
    extra: [
      { name: "drop_in_place", value: "fn" },
      { name: "size", value: "8" },
      { name: "align", value: "8" },
      { name: "fmt", value: "fn(&f64, &mut Formatter)" },
    ],
    note: "Gruby wskaźnik: drugi adres prowadzi do tablicy metod. W C++ `unique_ptr<Base>` ma 8 B, a wskaźnik na vtable (vptr) jest ukryty W OBIEKCIE — dlatego `f64` w Rust nie musi niczego „dziedziczyć”, żeby być obiektem cechy.",
  },
  {
    id: "rc",
    name: "Rc<String>",
    code: 'let a = Rc::new(String::from("hej"));\nlet b = Rc::clone(&a);',
    stack: [
      { name: "a: ptr", value: "→ RcBox", tone: "accent" },
      { name: "b: ptr", value: "→ RcBox", tone: "accent" },
    ],
    stackSize: 8,
    stackNote: " każdy",
    heapTitle: "sterta · RcBox (40 B)",
    heap: [
      { name: "strong: Cell<usize>", value: "2", tone: "accent" },
      { name: "weak: Cell<usize>", value: "1*", tone: "purple" },
      { name: "value.ptr", value: "→ bajty" },
      { name: "value.len", value: "3" },
      { name: "value.cap", value: "3" },
    ],
    extraTitle: "sterta · bufor Stringa",
    extra: [{ name: "bajty", value: "h e j" }],
    note: "Oba uchwyty wskazują tę samą alokację. *Wewnętrzny licznik weak zaczyna od 1 (wspólny „słaby” udział wszystkich silnych) — `Rc::weak_count` odejmuje go i zwraca 0. Rc + String = dwie alokacje.",
  },
  {
    id: "sharedptr",
    name: "C++: shared_ptr<T>",
    code: "auto a = std::make_shared<std::string>(\"hej\");\nauto b = a;   // kopia = atomowe +1",
    stack: [
      { name: "a: obj ptr", value: "→ T", tone: "accent" },
      { name: "a: ctrl ptr", value: "→ blok kontrolny", tone: "purple" },
    ],
    stackSize: 16,
    stackNote: " każdy",
    heapTitle: "sterta · blok kontrolny (make_shared)",
    heap: [
      { name: "vptr (deleter/alokator)", value: "→ vtable", tone: "purple" },
      { name: "use_count: atomic", value: "2", tone: "accent" },
      { name: "weak_count: atomic", value: "1*", tone: "purple" },
      { name: "std::string", value: "\"hej\" (SSO)" },
    ],
    extraTitle: "bez make_shared: shared_ptr<T>(new T)",
    extra: [
      { name: "alokacja 1", value: "blok kontrolny" },
      { name: "alokacja 2", value: "obiekt T" },
    ],
    note: "Dla porównania: `shared_ptr` ma DWA wskaźniki (16 B), bo obiekt i blok kontrolny mogą być osobno (konstruktor aliasujący, własny deleter). Liczniki są zawsze atomowe. `Rc`/`Arc` mają 8 B i zawsze jedną alokację — jak `make_shared`.",
  },
  {
    id: "arcmutex",
    name: "Arc<Mutex<Vec<i32>>>",
    code: "let m = Arc::new(Mutex::new(vec![1, 2]));",
    stack: [{ name: "ptr", value: "→ ArcInner", tone: "accent" }],
    stackSize: 8,
    heapTitle: "sterta · ArcInner",
    heap: [
      { name: "strong: AtomicUsize", value: "1", tone: "accent" },
      { name: "weak: AtomicUsize", value: "1*", tone: "purple" },
      { name: "mutex: futex u32", value: "0 (otwarty)", tone: "orange" },
      { name: "poison: bool", value: "false" },
      { name: "data: Vec{ptr,len,cap}", value: "→ [1, 2]" },
    ],
    extraTitle: "sterta · bufor Vec",
    extra: [{ name: "i32 × 2", value: "1, 2" }],
    note: "Liczniki są atomowe (bezpieczne między wątkami, ale droższe). Mutex na Linuksie to 4-bajtowy futex — wątki czekają w jądrze tylko przy rywalizacji. W C++ `std::mutex` (40 B na Linuksie) leży osobno obok danych.",
  },
  {
    id: "refcell",
    name: "RefCell<i32>",
    code: "let c = RefCell::new(7);",
    stack: [
      { name: "borrow: Cell<isize>", value: "0", tone: "orange" },
      { name: "value: UnsafeCell<i32>", value: "7" },
    ],
    stackSize: 16,
    note: "RefCell nie alokuje — żyje tam, gdzie go umieścisz (tu na stosie). Ma tylko licznik pożyczeń obok wartości. Do sterty trafia dopiero w Rc<RefCell<T>>.",
  },
  {
    id: "cow",
    name: "Cow<str>",
    code: 'let b: Cow<str> = Cow::Borrowed("hej");\nlet o: Cow<str> = Cow::Owned(String::from("hej"));',
    stack: [
      { name: "b: Borrowed ptr", value: "→ .rodata", tone: "accent" },
      { name: "b: len", value: "3" },
      { name: "b: (znacznik)", value: "cap = nisza", tone: "orange" },
    ],
    stackSize: 24,
    heapTitle: "o: Owned(String) · 24 B",
    heap: [
      { name: "ptr", value: "→ sterta", tone: "accent" },
      { name: "len", value: "3" },
      { name: "cap", value: "3", tone: "orange" },
    ],
    extraTitle: "sterta · bufor Stringa (tylko Owned)",
    extra: [{ name: "bajty", value: "h e j" }],
    note: "`Cow<str>` ma rozmiar `String`: wariant jest zakodowany w niewykorzystanych wartościach pola `cap` (nisza). `Borrowed` wskazuje na cudze dane (tu: literał w pliku binarnym) — zero alokacji. `Owned` ma własny bufor na stercie.",
  },
  {
    id: "option",
    name: "Option<Box<T>>",
    code: "let x: Option<Box<u64>> = None;",
    stack: [{ name: "ptr", value: "null = None", tone: "accent" }],
    stackSize: 8,
    note: "Box nigdy nie jest null, więc kompilator używa wartości 0 jako `None` (optymalizacja niszy). Option<Box<T>> kosztuje tyle co Box<T> — to odpowiednik „nullowalnego” `unique_ptr`, ale kompilator wymusza sprawdzenie.",
  },
];

function LayoutViz() {
  const theme = useHostTheme();
  const [id, setId] = useCanvasState<string>("layout-id", "rc");
  const L = LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];

  const toneColor = (t?: Field["tone"]) =>
    t === "accent" ? theme.accent.primary : t === "purple" ? theme.category.purple : t === "orange" ? theme.category.orange : theme.text.primary;

  const box = (title: string, fields: Field[], dashed = false) => (
    <div style={{ border: `1px ${dashed ? "dashed" : "solid"} ${theme.stroke.secondary}`, borderRadius: 6, overflow: "hidden", minWidth: 0 }}>
      <div style={{ padding: "5px 10px", fontSize: 11, color: theme.text.tertiary, borderBottom: `1px solid ${theme.stroke.tertiary}`, fontFamily: MONO }}>
        {title}
      </div>
      {fields.map((f, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            padding: "6px 10px",
            fontFamily: MONO,
            fontSize: 12,
            borderBottom: i < fields.length - 1 ? `1px solid ${theme.stroke.tertiary}` : "none",
          }}
        >
          <span style={{ color: theme.text.secondary }}>{f.name}</span>
          <span style={{ color: toneColor(f.tone) }}>{f.value}</span>
        </div>
      ))}
    </div>
  );

  const arrow = <div style={{ textAlign: "center", color: theme.accent.primary, fontSize: 18 }}>→</div>;

  return (
    <Stack gap={14}>
      <Row gap={6} wrap>
        {LAYOUTS.map((l) => (
          <Pill key={l.id} active={l.id === L.id} onClick={() => setId(l.id)}>
            {l.name}
          </Pill>
        ))}
      </Row>
      <CodeBlock block={{ code: L.code }} />
      <Grid
        columns={L.heap ? (L.extra ? "1fr 30px 1.3fr 30px 1fr" : "1fr 30px 1.3fr") : "minmax(0, 360px)"}
        gap={6}
        align="center"
      >
        {box(`stos · ${L.stackSize} B${L.stackNote ?? ""}`, L.stack)}
        {L.heap && arrow}
        {L.heap && box(L.heapTitle ?? "sterta", L.heap)}
        {L.extra && arrow}
        {L.extra && box(L.extraTitle ?? "", L.extra, true)}
      </Grid>
      <Callout tone="info">
        <Rich text={L.note} />
      </Callout>
    </Stack>
  );
}

// =====================================================================
// Wizualizacja 4: który smart pointer wybrać?
// =====================================================================
type Choice = { type: string; cpp: string; code: string; why: string };

function choose(shared: boolean, threads: boolean, mutate: boolean, recursive: boolean): Choice {
  if (!shared) {
    if (recursive)
      return {
        type: "Box<T>",
        cpp: "std::unique_ptr<T>",
        code: "enum Drzewo { Lisc(i32), Wezel(Box<Drzewo>, Box<Drzewo>) }",
        why: "Jeden właściciel, ale typ rekurencyjny lub obiekt cechy wymaga sterty. Mutacja zwykłym `&mut`.",
      };
    return {
      type: "T (bez smart pointera)",
      cpp: "wartość + std::move",
      code: threads
        ? "let dane = vec![1, 2];\nthread::spawn(move || println!(\"{dane:?}\"));   // przeniesienie własności"
        : "let mut dane = vec![1, 2];\ndane.push(3);   // zwykła własność i &mut",
      why: threads
        ? "Jeden właściciel w wątku: po prostu przenieś wartość (`move`). Do pożyczenia lokalnych danych użyj `thread::scope`."
        : "Nie potrzebujesz smart pointera — zwykła własność i pożyczki wystarczą. Jeśli funkcja czasem zwraca pożyczone, a czasem nowe dane — użyj `Cow`.",
    };
  }
  if (!threads) {
    if (mutate)
      return {
        type: "Rc<RefCell<T>>",
        cpp: "std::shared_ptr<T> (bez sprawdzeń)",
        code: "let wspolne = Rc::new(RefCell::new(vec![]));\nlet kopia = Rc::clone(&wspolne);\nkopia.borrow_mut().push(1);",
        why: "Wielu właścicieli w jednym wątku + mutacja. Dla typów Copy: `Rc<Cell<T>>`. Pamiętaj o `Weak` przy cyklach.",
      };
    return {
      type: "Rc<T>",
      cpp: "std::shared_ptr<const T>",
      code: "let konfig = Rc::new(Konfig::wczytaj());\nlet dla_modulu = Rc::clone(&konfig);",
      why: "Współdzielony odczyt w jednym wątku, najtańsze liczenie referencji (bez atomików).",
    };
  }
  if (mutate)
    return {
      type: "Arc<Mutex<T>> / Arc<RwLock<T>>",
      cpp: "std::shared_ptr<T> + std::mutex obok",
      code: "let stan = Arc::new(Mutex::new(0));\nlet s = Arc::clone(&stan);\nthread::spawn(move || *s.lock().unwrap() += 1);",
      why: "Wielu właścicieli w wielu wątkach + mutacja. Dla liczb: `Arc<AtomicU64>`. Często czytane: `RwLock`. Rozważ też kanały (mpsc).",
    };
  return {
    type: "Arc<T>",
    cpp: "std::shared_ptr<const T>",
    code: "let dane = Arc::new(wczytaj());\nlet d = Arc::clone(&dane);\nthread::spawn(move || analizuj(&d));",
    why: "Współdzielony, niezmienny odczyt między wątkami. Atomowy licznik, brak blokad przy odczycie.",
  };
}

function ChooserViz() {
  const theme = useHostTheme();
  const [shared, setShared] = useCanvasState<boolean>("ch-shared", true);
  const [threads, setThreads] = useCanvasState<boolean>("ch-threads", false);
  const [mutate, setMutate] = useCanvasState<boolean>("ch-mutate", true);
  const [recursive, setRecursive] = useCanvasState<boolean>("ch-rec", false);
  const c = choose(shared, threads, mutate, recursive);

  const q = (label: string, val: boolean, set: (v: boolean) => void) => (
    <Row gap={10} align="center" justify="space-between">
      <Text size="small">{label}</Text>
      <Row gap={4}>
        <Pill size="sm" active={val} onClick={() => set(true)}>tak</Pill>
        <Pill size="sm" active={!val} onClick={() => set(false)}>nie</Pill>
      </Row>
    </Row>
  );

  return (
    <Grid columns="1fr 1.2fr" gap={24} align="start">
      <Stack gap={10}>
        {q("Czy wiele części programu ma POSIADAĆ wartość?", shared, setShared)}
        {q("Czy dane przechodzą między wątkami?", threads, setThreads)}
        {q("Czy trzeba je zmieniać po współdzieleniu?", mutate, setMutate)}
        {!shared && q("Typ rekurencyjny lub dyn Trait?", recursive, setRecursive)}
      </Stack>
      <Stack gap={10}>
        <Text size="small" tone="tertiary">Zalecany wybór</Text>
        <span style={{ fontFamily: MONO, fontSize: 20, color: theme.accent.primary }}>{c.type}</span>
        <Text size="small" tone="secondary">
          Odpowiednik w C++: <Code>{c.cpp}</Code>
        </Text>
        <CodeBlock block={{ code: c.code }} />
        <Text size="small" tone="secondary">
          <Rich text={c.why} />
        </Text>
      </Stack>
    </Grid>
  );
}

// =====================================================================
// Wizualizacja 5: C++ vs Rust obok siebie
// =====================================================================
type Pair = {
  id: string;
  name: string;
  cpp: string;
  rust: string;
  same: string;
  diff: string;
};

const PAIRS: Pair[] = [
  {
    id: "unique",
    name: "unique_ptr ↔ Box",
    cpp: `#include <memory>

auto p = std::make_unique<Widget>(42);
auto q = std::move(p);   // p jest teraz nullptr
p->run();                // kompiluje się! UB / crash w czasie działania

std::unique_ptr<Widget> pusty;   // może być null
if (pusty) { pusty->run(); }     // sprawdzenie ręczne`,
    rust: `let p = Box::new(Widget::new(42));
let q = p;               // przeniesienie własności
// p.run();              // error[E0382]: borrow of moved value: p

let pusty: Option<Box<Widget>> = None;   // „null” tylko przez Option
if let Some(w) = &pusty { w.run(); }     // sprawdzenie wymuszone typem`,
    same: "Jeden właściciel, tylko przenoszenie (brak kopii), destruktor zwalnia pamięć, ten sam rozmiar co surowy wskaźnik.",
    diff: "Po `std::move` obiekt w C++ wciąż istnieje (jako null) i można go przypadkiem użyć. W Rust przeniesiona zmienna jest martwa — kompilator to sprawdza. `Box` nigdy nie jest null.",
  },
  {
    id: "shared",
    name: "shared_ptr ↔ Rc / Arc",
    cpp: `auto a = std::make_shared<Config>();
auto b = a;                    // niejawna kopia: atomowe +1 (zawsze)

std::thread t([a] { use(*a); });   // OK: licznik jest bezpieczny wątkowo...
a->value = 5;                      // ...ale dane nie: wyścig danych (UB)
t.join();`,
    rust: `let a = Rc::new(Config::default());
let b = Rc::clone(&a);         // jawne, nieatomowe +1
// thread::spawn(move || use_cfg(&a));
// error[E0277]: Rc<Config> cannot be sent between threads safely

let a = Arc::new(Config::default());  // wersja atomowa dla wątków
let a2 = Arc::clone(&a);
thread::spawn(move || use_cfg(&a2));
// a.value = 5;                // error: cannot assign to data in an Arc`,
    same: "Liczenie referencji z licznikami silnych i słabych w bloku na stercie; wartość ginie przy strong == 0, blok przy weak == 0.",
    diff: "C++ ma jeden typ z zawsze atomowym licznikiem i pozwala mutować współdzielone dane. Rust rozdziela `Rc` (szybki, 1 wątek) i `Arc` (atomowy) — kompilator pilnuje, który jest dozwolony — a współdzielone dane są tylko do odczytu.",
  },
  {
    id: "weak",
    name: "weak_ptr ↔ Weak",
    cpp: `struct Node {
    std::weak_ptr<Node> parent;
    std::vector<std::shared_ptr<Node>> children;
};

if (auto p = node->parent.lock()) {   // shared_ptr lub pusty
    p->visit();
}
bool martwy = node->parent.expired();`,
    rust: `struct Node {
    parent: RefCell<Weak<Node>>,
    children: RefCell<Vec<Rc<Node>>>,
}

if let Some(p) = node.parent.borrow().upgrade() {   // Option<Rc<Node>>
    p.visit();
}
let martwy = node.parent.borrow().strong_count() == 0;`,
    same: "Prawie identyczne: słaby wskaźnik nie podtrzymuje wartości, `lock()` / `upgrade()` dają silny wskaźnik lub nic. Cykle silnych wskaźników wyciekają w obu językach.",
    diff: "W Rust musisz dodać `RefCell`, żeby ustawić rodzica po utworzeniu węzła (wspólne dane są niezmienne). `Option` zamiast pustego `shared_ptr` wymusza obsłużenie braku.",
  },
  {
    id: "mutex",
    name: "std::mutex ↔ Mutex<T>",
    cpp: `std::mutex m;
int licznik = 0;                  // dane OBOK blokady

void inc() {
    std::lock_guard<std::mutex> g(m);
    ++licznik;
}
void zapomnialem() {
    ++licznik;                    // kompiluje się: wyścig danych (UB)
}`,
    rust: `let licznik = Mutex::new(0);     // dane WEWNĄTRZ blokady

fn inc(licznik: &Mutex<i32>) {
    let mut g = licznik.lock().unwrap();   // MutexGuard ≈ lock_guard
    *g += 1;
}
// licznik += 1;                  // error: brak dostępu bez lock()`,
    same: "RAII strażnik blokady (`lock_guard` / `MutexGuard`) odblokowuje w destruktorze. Zakleszczenia możliwe w obu.",
    diff: "W C++ związek „ta blokada chroni te dane” istnieje tylko w komentarzu. W Rust dane są w środku `Mutex<T>` — nie da się ich dotknąć bez blokady. Rust dodatkowo zatruwa mutex po panice.",
  },
  {
    id: "mutable",
    name: "mutable ↔ Cell / RefCell",
    cpp: `class Cache {
    mutable std::optional<int> v;   // można zmieniać w metodzie const
public:
    int get() const {
        if (!v) v = compute();
        return *v;
    }
};`,
    rust: `struct Cache { v: OnceCell<i32> }   // albo Cell / RefCell

impl Cache {
    fn get(&self) -> i32 {
        *self.v.get_or_init(compute)
    }
}`,
    same: "Mutacja z „niezmiennego” kontekstu (`const` metoda / `&self`) dla cache, liczników, leniwej inicjalizacji.",
    diff: "`mutable` niczego nie sprawdza i nie chroni przed wątkami. `Cell`/`RefCell` są `!Sync` (kompilator blokuje użycie z wielu wątków), a `RefCell` w czasie działania pilnuje reguły „wielu czytelników albo jeden pisarz”.",
  },
  {
    id: "cow",
    name: "string_view/string ↔ Cow",
    cpp: `// Brak std::cow — ręcznie przez variant
using MaybeOwned = std::variant<std::string_view, std::string>;

MaybeOwned trim_spaces(std::string_view s) {
    if (s.find(' ') == std::string_view::npos)
        return s;                          // pożyczone
    std::string out(s);
    std::erase(out, ' ');
    return out;                            // własne
}
// string_view może przeżyć źródło -> wiszący wskaźnik (UB)`,
    rust: `fn trim_spaces(s: &str) -> Cow<str> {
    if !s.contains(' ') {
        return Cow::Borrowed(s);          // pożyczone
    }
    Cow::Owned(s.replace(' ', ""))        // własne
}

let c = trim_spaces("a b");
println!("{}", c.len());                 // Deref do &str, bez std::visit
// lifetime 'a pilnuje, by c nie przeżył źródła`,
    same: "Ten sam pomysł: zwróć widok na cudze dane, gdy nic nie zmieniasz; zaalokuj tylko przy zmianie.",
    diff: "Rust ma gotowy typ z `Deref`, `to_mut()` i `into_owned()`, a czas życia pożyczki jest sprawdzany. Historyczny COW w `std::string` (libstdc++ przed C++11) został zakazany przez standard C++11 — to był współdzielony COW, bliższy `Rc::make_mut`.",
  },
  {
    id: "dangling",
    name: "T* / T& ↔ &T",
    cpp: `int* wisz() {
    auto p = std::make_unique<int>(5);
    return p.get();           // kompiluje się: wiszący wskaźnik
}

std::vector<int> v{1, 2};
int& pierwszy = v[0];
v.push_back(3);               // realokacja: pierwszy wisi (UB)`,
    rust: `fn wisz() -> &'static i32 {
    let p = Box::new(5);
    &p                        // error[E0515]: returns a reference to data owned by the function
}

let mut v = vec![1, 2];
let pierwszy = &v[0];
v.push(3);                    // error[E0502]: cannot borrow v as mutable
println!("{pierwszy}");`,
    same: "Smart pointer posiada dane, a zwykłe wskaźniki/referencje tylko na nie wskazują.",
    diff: "W C++ `get()` i referencje mogą przeżyć właściciela — to główne źródło błędów use-after-free. W Rust borrow checker (lifetimes) odrzuca taki kod w czasie kompilacji.",
  },
  {
    id: "poly",
    name: "unique_ptr<Base> ↔ Box<dyn Trait>",
    cpp: `struct Shape {
    virtual double area() const = 0;
    virtual ~Shape() = default;   // bez tego: UB przy delete przez Base*
};
struct Circle : Shape { double r; double area() const override { return 3.14*r*r; } };

std::vector<std::unique_ptr<Shape>> v;
v.push_back(std::make_unique<Circle>());`,
    rust: `trait Shape { fn area(&self) -> f64; }   // destruktor zawsze w vtable
struct Circle { r: f64 }
impl Shape for Circle { fn area(&self) -> f64 { 3.14 * self.r * self.r } }

let mut v: Vec<Box<dyn Shape>> = Vec::new();
v.push(Box::new(Circle { r: 1.0 }));

// impl Shape dla typu z innej biblioteki? Też można (np. dla f64).`,
    same: "Dynamiczne wywołania przez tablicę wirtualną, kolekcje różnych typów za wspólnym interfejsem.",
    diff: "C++: vptr w obiekcie, cienki wskaźnik (8 B), dziedziczenie, wymagany `virtual` destruktor. Rust: vtable w grubym wskaźniku (16 B), brak dziedziczenia, każdy typ może zaimplementować cechę później, `drop` zawsze poprawny.",
  },
];

function CppViz() {
  const theme = useHostTheme();
  const [id, setId] = useCanvasState<string>("cpp-pair", "unique");
  const P = PAIRS.find((p) => p.id === id) ?? PAIRS[0];

  return (
    <Stack gap={14}>
      <Row gap={6} wrap>
        {PAIRS.map((p) => (
          <Pill key={p.id} active={p.id === P.id} onClick={() => setId(p.id)}>
            {p.name}
          </Pill>
        ))}
      </Row>
      <Grid columns={2} gap={10}>
        <CodeBlock block={{ file: "C++", code: P.cpp }} />
        <CodeBlock block={{ file: "Rust", code: P.rust }} />
      </Grid>
      <Grid columns={2} gap={16}>
        <Stack gap={6} style={{ borderTop: `2px solid ${theme.category.green}`, paddingTop: 8 }}>
          <Text size="small" weight="semibold">Wspólne</Text>
          <Text size="small" tone="secondary">
            <Rich text={P.same} />
          </Text>
        </Stack>
        <Stack gap={6} style={{ borderTop: `2px solid ${theme.category.orange}`, paddingTop: 8 }}>
          <Text size="small" weight="semibold">Różnice</Text>
          <Text size="small" tone="secondary">
            <Rich text={P.diff} />
          </Text>
        </Stack>
      </Grid>
    </Stack>
  );
}

// =====================================================================
// Sekcja: przykładowe programy z przełącznikiem (Weak, Cow)
// =====================================================================
type Example = {
  id: string;
  name: string;
  when: string;
  code: string;
  points: string[];
  warn?: string;
};

function ExampleSwitcher({ stateKey, examples }: { stateKey: string; examples: Example[] }) {
  const [id, setId] = useCanvasState<string>(stateKey, examples[0].id);
  const E = examples.find((e) => e.id === id) ?? examples[0];
  return (
    <Stack gap={14}>
      <Row gap={6} wrap>
        {examples.map((e, i) => (
          <Pill key={e.id} active={e.id === E.id} onClick={() => setId(e.id)}>
            {`${i + 1}. ${e.name}`}
          </Pill>
        ))}
      </Row>
      <Text tone="secondary">
        <Rich text={E.when} />
      </Text>
      <Grid columns="1.7fr 1fr" gap={16} align="start">
        <CodeBlock block={{ code: E.code }} />
        <Stack gap={10}>
          <Text size="small" weight="semibold">Na co zwrócić uwagę</Text>
          <Bullets items={E.points} />
          {E.warn && (
            <Callout tone="warning" title="Pułapka">
              <Rich text={E.warn} />
            </Callout>
          )}
        </Stack>
      </Grid>
    </Stack>
  );
}

const WEAK_EXAMPLES: Example[] = [
  {
    id: "observer",
    name: "Obserwator / zdarzenia",
    when: "Wydawca zdarzeń zna subskrybentów, ale NIE decyduje o ich życiu. Subskrybent znika → wydawca sam przestaje go powiadamiać, bez ręcznego wypisywania.",
    code: `use std::{cell::RefCell, rc::{Rc, Weak}};

trait Obserwator { fn powiadom(&self, zdarzenie: &str); }

#[derive(Default)]
struct Wydawca {
    subskrybenci: RefCell<Vec<Weak<dyn Obserwator>>>,
}

impl Wydawca {
    fn subskrybuj(&self, o: &Rc<dyn Obserwator>) {
        self.subskrybenci.borrow_mut().push(Rc::downgrade(o));
    }

    fn emituj(&self, zdarzenie: &str) {
        // 1. usuń martwych i zbierz żywych (krótka pożyczka!)
        let zywi: Vec<Rc<dyn Obserwator>> = {
            let mut lista = self.subskrybenci.borrow_mut();
            lista.retain(|w| w.strong_count() > 0);
            lista.iter().filter_map(Weak::upgrade).collect()
        };
        // 2. powiadamiaj BEZ trzymania RefMut
        for o in zywi {
            o.powiadom(zdarzenie);
        }
    }
}

struct Logger(&'static str);
impl Obserwator for Logger {
    fn powiadom(&self, z: &str) { println!("[{}] {z}", self.0); }
}

let wydawca = Wydawca::default();
let log: Rc<dyn Obserwator> = Rc::new(Logger("log"));
let ui: Rc<dyn Obserwator> = Rc::new(Logger("ui"));
wydawca.subskrybuj(&log);
wydawca.subskrybuj(&ui);

wydawca.emituj("start");   // [log] start, [ui] start
drop(ui);                  // ui znika — wydawca go nie trzymał
wydawca.emituj("stop");    // [log] stop`,
    points: [
      "`Weak<dyn Trait>` powstaje z `Rc<dyn Trait>` przez `Rc::downgrade` — działa też dla obiektów cech.",
      "`retain(|w| w.strong_count() > 0)` sprząta martwe wpisy.",
      "Zbieramy żywych do `Vec` i zwalniamy `RefMut` PRZED wywołaniami — obserwator może bezpiecznie zasubskrybować się ponownie.",
    ],
    warn: "Wywołanie `o.powiadom()` wewnątrz `borrow_mut()` + subskrypcja z wnętrza obserwatora = panika `already borrowed`.",
  },
  {
    id: "cache",
    name: "Cache zasobów",
    when: "Cache zwraca ten sam zasób wielu użytkownikom, ale nie trzyma go przy życiu: gdy nikt już nie używa tekstury, pamięć jest zwalniana, a przy kolejnym żądaniu zasób zostanie wczytany ponownie.",
    code: `use std::{collections::HashMap, rc::{Rc, Weak}};

struct Tekstura { nazwa: String, piksele: Vec<u8> }

#[derive(Default)]
struct Menedzer { cache: HashMap<String, Weak<Tekstura>> }

impl Menedzer {
    fn pobierz(&mut self, nazwa: &str) -> Rc<Tekstura> {
        if let Some(t) = self.cache.get(nazwa).and_then(Weak::upgrade) {
            println!("trafienie: {nazwa}");
            return t;                                    // ktoś jej jeszcze używa
        }
        println!("wczytuję: {nazwa}");
        let t = Rc::new(Tekstura { nazwa: nazwa.into(), piksele: vec![0; 1024] });
        self.cache.insert(nazwa.into(), Rc::downgrade(&t));
        t
    }

    fn sprzataj(&mut self) {
        self.cache.retain(|_, w| w.strong_count() > 0);  // usuń martwe wpisy
    }
}

let mut m = Menedzer::default();
let a = m.pobierz("trawa");     // wczytuję: trawa
let b = m.pobierz("trawa");     // trafienie: trawa
assert!(Rc::ptr_eq(&a, &b));    // ta sama alokacja

drop(a);
drop(b);                         // tekstura zwolniona mimo wpisu w cache
let c = m.pobierz("trawa");     // wczytuję: trawa (ponownie)
m.sprzataj();`,
    points: [
      "`.and_then(Weak::upgrade)` — zwięzłe „pobierz z mapy i spróbuj podnieść”.",
      "Gdyby cache trzymał `Rc`, nic nigdy nie zostałoby zwolnione (cache = wyciek).",
      "Wersja wielowątkowa: `Mutex<HashMap<String, sync::Weak<T>>>` i `Arc`.",
    ],
  },
  {
    id: "callback",
    name: "Callback bez cyklu",
    when: "Obiekt przechowuje domknięcie (handler kliknięcia, timer), a domknięcie potrzebuje dostępu do obiektu. Gdy domknięcie złapie `Rc`, powstaje cykl obiekt → domknięcie → obiekt.",
    code: `use std::{cell::RefCell, rc::{Rc, Weak}};

struct Okno {
    tytul: RefCell<String>,
    przy_kliknieciu: RefCell<Option<Box<dyn Fn()>>>,
}

let okno = Rc::new(Okno {
    tytul: RefCell::new("Edytor".into()),
    przy_kliknieciu: RefCell::new(None),
});

// ŹLE: domknięcie trzyma Rc -> cykl -> wyciek
// let o = Rc::clone(&okno);
// *okno.przy_kliknieciu.borrow_mut() = Some(Box::new(move || o.tytul.borrow_mut().push('*')));

// DOBRZE: domknięcie trzyma Weak
let slabe: Weak<Okno> = Rc::downgrade(&okno);
*okno.przy_kliknieciu.borrow_mut() = Some(Box::new(move || {
    if let Some(o) = slabe.upgrade() {
        o.tytul.borrow_mut().push('*');     // okno jeszcze istnieje
    }
}));

// symulacja kliknięcia
if let Some(f) = okno.przy_kliknieciu.borrow().as_ref() {
    f();
}
assert_eq!(*okno.tytul.borrow(), "Edytor*");
assert_eq!(Rc::strong_count(&okno), 1);    // brak cyklu
drop(okno);                                // wszystko zwolnione`,
    points: [
      "Ten sam wzorzec w GUI (gtk-rs, slint), timerach, async taskach i event loopach.",
      "W gtk-rs jest do tego makro `glib::clone!(#[weak] okno, ...)`.",
      "`strong_count == 1` po rejestracji = dowód, że nie ma cyklu.",
    ],
  },
  {
    id: "cyclic",
    name: "Rc::new_cyclic (shared_from_this)",
    when: "Obiekt potrzebuje `Rc` do samego siebie, np. żeby zarejestrować się gdzieś albo przekazać siebie dalej z metody `&self`. `Rc::new_cyclic` daje `Weak` do obiektu, ZANIM obiekt powstanie.",
    code: `use std::rc::{Rc, Weak};

struct Wezel {
    ja: Weak<Wezel>,
    nazwa: String,
}

impl Wezel {
    fn nowy(nazwa: &str) -> Rc<Self> {
        Rc::new_cyclic(|ja: &Weak<Wezel>| {
            // tu ja.upgrade() == None — obiekt jeszcze nie istnieje
            Wezel { ja: ja.clone(), nazwa: nazwa.into() }
        })
    }

    // odpowiednik shared_from_this() z C++
    fn rc(&self) -> Rc<Self> {
        self.ja.upgrade().expect("skoro mamy &self, obiekt żyje")
    }

    fn zarejestruj(&self, rejestr: &mut Vec<Rc<Wezel>>) {
        rejestr.push(self.rc());
    }
}

let w = Wezel::nowy("serwer");
let mut rejestr = Vec::new();
w.zarejestruj(&mut rejestr);
assert!(Rc::ptr_eq(&w, &rejestr[0]));
println!("{}", Rc::strong_count(&w));     // 2`,
    points: [
      "Pole `ja: Weak<Self>` nie tworzy cyklu — obiekt nie trzyma się przy życiu.",
      "`Arc::new_cyclic` działa tak samo dla wątków.",
      "Bez `new_cyclic` trzeba by `RefCell<Weak<Self>>` i ustawiać pole po utworzeniu.",
    ],
  },
  {
    id: "thread",
    name: "Wątek w tle (Arc + Weak)",
    when: "Wątek roboczy działa tylko tak długo, jak istnieje serwis. Gdyby trzymał `Arc`, serwis nigdy by nie zniknął, a wątek nigdy by się nie skończył.",
    code: `use std::sync::{Arc, Mutex, Weak};
use std::{thread, time::Duration};

struct Serwis { tiki: Mutex<u64> }

let serwis = Arc::new(Serwis { tiki: Mutex::new(0) });
let slaby: Weak<Serwis> = Arc::downgrade(&serwis);

let watek = thread::spawn(move || {
    while let Some(s) = slaby.upgrade() {      // serwis jeszcze żyje?
        *s.tiki.lock().unwrap() += 1;
        drop(s);                               // NIE trzymaj Arc podczas snu
        thread::sleep(Duration::from_millis(10));
    }
    println!("serwis zniknął — wątek kończy pracę");
});

thread::sleep(Duration::from_millis(50));
println!("tiki: {}", serwis.tiki.lock().unwrap());
drop(serwis);              // ostatni silny Arc
watek.join().unwrap();     // wątek sam się zakończył`,
    points: [
      "`std::sync::Weak` to wersja dla `Arc`: `Arc::downgrade`, `upgrade()` → `Option<Arc<T>>`.",
      "Wzorzec „okresowe zadanie żyje tyle, co właściciel” — sprzątanie cache, heartbeat, metryki.",
    ],
    warn: "Gdyby `s` żył przez `sleep`, `drop(serwis)` w wątku głównym nie byłby ostatnim `Arc` — serwis mógłby zostać zniszczony w wątku roboczym albo żyć dłużej niż oczekujesz.",
  },
  {
    id: "list",
    name: "Lista dwukierunkowa / graf",
    when: "Wskaźniki w przód są silne (posiadają następny węzeł), wskaźniki wstecz słabe. Dzięki temu usunięcie głowy zwalnia całą listę.",
    code: `use std::{cell::RefCell, rc::{Rc, Weak}};

type Silny = Rc<RefCell<Wezel>>;

struct Wezel {
    wartosc: i32,
    nast: Option<Silny>,               // silny w przód
    poprz: Option<Weak<RefCell<Wezel>>>, // słaby wstecz
}

fn nowy(w: i32) -> Silny {
    Rc::new(RefCell::new(Wezel { wartosc: w, nast: None, poprz: None }))
}

fn polacz(a: &Silny, b: &Silny) {
    a.borrow_mut().nast = Some(Rc::clone(b));
    b.borrow_mut().poprz = Some(Rc::downgrade(a));
}

let a = nowy(1);
let b = nowy(2);
let c = nowy(3);
polacz(&a, &b);
polacz(&b, &c);

// chodzenie wstecz z c
let poprz = c.borrow().poprz.as_ref().and_then(Weak::upgrade).unwrap();
assert_eq!(poprz.borrow().wartosc, 2);
drop(poprz);

drop(a);                              // a zwolnione: nikt go silnie nie trzyma
assert!(b.borrow().poprz.as_ref().unwrap().upgrade().is_none());`,
    points: [
      "Każda para strzałek A ⇄ B musi mieć jedną stronę słabą.",
      "W produkcyjnym kodzie listy/grafy częściej robi się na indeksach (`Vec<Wezel>` + `usize`) lub w arenach — mniej `RefCell`, brak liczników.",
    ],
  },
];

const COW_EXAMPLES: Example[] = [
  {
    id: "basics",
    name: "Podstawy: tworzenie i odczyt",
    when: "`Cow<'a, B>` to enum z dwoma wariantami. `B` to typ „pożyczany” (`str`, `[T]`, `Path`), a wariant `Owned` przechowuje `B::Owned` (`String`, `Vec<T>`, `PathBuf`).",
    code: `use std::borrow::Cow;

// pub enum Cow<'a, B: ?Sized + ToOwned> {
//     Borrowed(&'a B),
//     Owned(<B as ToOwned>::Owned),
// }

// Tworzenie
let a: Cow<str> = Cow::Borrowed("literał");          // bez alokacji
let b: Cow<str> = Cow::Owned(String::from("własny")); // posiada String
let c: Cow<str> = "z &str".into();                    // From<&str>   -> Borrowed
let d: Cow<str> = format!("{}!", 1).into();          // From<String> -> Owned
let e: Cow<[i32]> = Cow::Borrowed(&[1, 2, 3]);
let f: Cow<[i32]> = vec![4, 5].into();               // Owned(Vec)

// Odczyt: Cow<B> implementuje Deref<Target = B>
println!("{} {}", a.len(), b.to_uppercase());
fn wypisz(s: &str) { println!("{s}"); }
wypisz(&a);                                           // &Cow<str> -> &str
let suma: i32 = e.iter().sum();

// Sprawdzenie wariantu
match &a {
    Cow::Borrowed(s) => println!("pożyczone: {s}"),
    Cow::Owned(s) => println!("własne: {s}"),
}
assert!(matches!(d, Cow::Owned(_)));

// Porównania działają po zawartości
assert_eq!(Cow::Borrowed("x"), Cow::<str>::Owned("x".to_string()));`,
    points: [
      "Dla odczytu wariant jest przezroczysty — `Cow<str>` używasz jak `&str`.",
      "`Cow<str>` bez lifetime w sygnaturze funkcji (`fn f(s: &str) -> Cow<str>`) dostaje lifetime z elizji.",
    ],
  },
  {
    id: "normalize",
    name: "Normalizacja / escapowanie",
    when: "Klasyczne zastosowanie: funkcja przetwarza tekst, ale w większości przypadków NIE musi go zmieniać. Zwracając `Cow`, alokuje tylko dla tych nielicznych wejść, które wymagają zmiany.",
    code: `use std::borrow::Cow;

fn escape_html(s: &str) -> Cow<str> {
    if !s.contains(['<', '>', '&', '"']) {
        return Cow::Borrowed(s);                // szybka ścieżka: zero alokacji
    }
    let mut out = String::with_capacity(s.len() + 16);
    for ch in s.chars() {
        match ch {
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '&' => out.push_str("&amp;"),
            '"' => out.push_str("&quot;"),
            _ => out.push(ch),
        }
    }
    Cow::Owned(out)
}

fn normalizuj_sciezke(p: &str) -> Cow<str> {
    if p.contains('\\\\') { Cow::Owned(p.replace('\\\\', "/")) } else { Cow::Borrowed(p) }
}

for tytul in ["Rust", "A < B", "Tom & Jerry"] {
    let bezpieczny = escape_html(tytul);
    let rodzaj = if matches!(bezpieczny, Cow::Borrowed(_)) { "bez kopii" } else { "alokacja" };
    println!("{bezpieczny:<20} {rodzaj}");
}
// Rust                 bez kopii
// A &lt; B             alokacja
// Tom &amp; Jerry      alokacja`,
    points: [
      "Wywołujący dostaje jeden typ niezależnie od ścieżki.",
      "Funkcje można łączyć: `escape_html(&normalizuj_sciezke(p))` — pożyczka z `Cow` przez `Deref`.",
      "Ten sam pomysł w std: `String::from_utf8_lossy`, `Path::to_string_lossy`, `OsStr::to_string_lossy`.",
    ],
  },
  {
    id: "modify",
    name: "Zapis: to_mut i into_owned",
    when: "`Cow` można modyfikować. `to_mut()` zwraca `&mut B::Owned` — jeśli wariant to `Borrowed`, najpierw klonuje dane (`to_owned()`) i zmienia się w `Owned`. Kolejne `to_mut()` już nie kopiują.",
    code: `use std::borrow::Cow;

let zrodlo = String::from("cześć");
let mut c: Cow<str> = Cow::Borrowed(&zrodlo);

// Zapis / modyfikacja
c.to_mut().push_str(", świecie");   // 1. klon: Borrowed -> Owned
c.to_mut().push('!');               // 2. już Owned: bez kopii
assert!(matches!(c, Cow::Owned(_)));
assert_eq!(c, "cześć, świecie!");
assert_eq!(zrodlo, "cześć");        // źródło nietknięte

// Podmiana całej wartości
c = Cow::Borrowed("nowa");
*c.to_mut() = String::from("zastąpiona");

// Warunkowa modyfikacja — klon tylko gdy trzeba
fn abs_all(dane: &mut Cow<[i32]>) {
    for i in 0..dane.len() {
        if dane[i] < 0 {
            dane.to_mut()[i] = -dane[i];
        }
    }
}
let mut v = Cow::Borrowed(&[1, -2, 3][..]);
abs_all(&mut v);                    // Owned([1, 2, 3])

// Wyjęcie wartości posiadanej
let s: String = c.into_owned();     // Owned: przeniesienie, Borrowed: klon
let w: Vec<i32> = v.into_owned();`,
    points: [
      "`to_mut()` wymaga `&mut Cow` — sama `Cow` musi być `mut`.",
      "`into_owned()` zawsze daje typ posiadany; jest darmowe dla `Owned`.",
      "`Cow` NIE ma `DerefMut` — zapis tylko przez `to_mut()`, żeby klon był jawny.",
    ],
  },
  {
    id: "struct",
    name: "Cow w strukturach i API",
    when: "Pola `Cow<'a, str>` pozwalają tworzyć strukturę z literału, z pożyczonego bufora albo z dynamicznie zbudowanego `String` — bez osobnych typów i bez wymuszania alokacji.",
    code: `use std::borrow::Cow;

#[derive(Debug, Clone)]
struct Naglowek<'a> {
    nazwa: Cow<'a, str>,
    wartosc: Cow<'a, str>,
}

impl<'a> Naglowek<'a> {
    // przyjmij &str, String albo Cow — bez wymuszania alokacji
    fn new(nazwa: impl Into<Cow<'a, str>>, wartosc: impl Into<Cow<'a, str>>) -> Self {
        Naglowek { nazwa: nazwa.into(), wartosc: wartosc.into() }
    }

    // oderwij od czasu życia wejścia (np. by zapisać w kolejce)
    fn into_static(self) -> Naglowek<'static> {
        Naglowek {
            nazwa: Cow::Owned(self.nazwa.into_owned()),
            wartosc: Cow::Owned(self.wartosc.into_owned()),
        }
    }
}

let surowe = String::from("Host: example.com");
let (k, v) = surowe.split_once(": ").unwrap();

let h1 = Naglowek::new(k, v);                              // pożycza z surowe
let h2 = Naglowek::new("Content-Length", 42.to_string());  // literał + String
let trwaly: Naglowek<'static> = h1.clone().into_static();
drop(surowe);                     // h1 już nie może żyć, trwały — może

// Błędy i nazwy: zwykle stałe, czasem dynamiczne
struct Blad { opis: Cow<'static, str> }
let b1 = Blad { opis: "timeout".into() };
let b2 = Blad { opis: format!("kod {}", 503).into() };`,
    points: [
      "`impl Into<Cow<'a, str>>` w parametrze = wygodne API przyjmujące `&str` i `String`.",
      "`Cow<'static, str>` to idiom dla pól, które w 90% przypadków są literałami.",
      "Z serde: `#[serde(borrow)]` przy polu `Cow<'a, str>` — deserializacja bez kopii, gdy to możliwe.",
    ],
  },
  {
    id: "clone",
    name: "Klonowanie i pożyczanie",
    when: "`Clone` na `Cow` zachowuje wariant: klon `Borrowed` to tylko skopiowana referencja (tanio), klon `Owned` to pełna kopia danych.",
    code: `use std::borrow::Cow;

let tekst = String::from("duży tekst...");
let pozyczony: Cow<str> = Cow::Borrowed(&tekst);
let wlasny: Cow<str> = Cow::Owned(tekst.clone());

// Klonowanie
let k1 = pozyczony.clone();   // Borrowed: kopiuje tylko &str (16 B)
let k2 = wlasny.clone();      // Owned: alokuje i kopiuje bufor

// Pożyczanie
let r: &str = &pozyczony;     // Deref
let r2: &str = wlasny.as_ref();
let r3: &str = &*k2;

// Pożyczenie Cow jako Cow (bez kopii, krótszy lifetime)
fn widok<'b>(c: &'b Cow<'_, str>) -> Cow<'b, str> {
    Cow::Borrowed(c.as_ref())
}
let tani = widok(&wlasny);    // Borrowed — wskazuje na bufor wlasny

// Do typu posiadanego
let s1: String = pozyczony.to_string();      // zawsze kopia
let s2: String = wlasny.into_owned();        // bez kopii (było Owned)`,
    points: [
      "Klon `Cow` nie zmienia wariantu — `Borrowed` pozostaje tanim widokiem.",
      "`widok()` pokazuje, jak „pożyczyć” `Owned` jako `Borrowed` na krótszy czas.",
    ],
  },
  {
    id: "vs",
    name: "Cow vs Rc::make_mut vs String",
    when: "Dwa różne „copy-on-write”: `Cow` kopiuje przy zapisie dane POŻYCZONE, `Rc::make_mut` / `Arc::make_mut` kopiują dane WSPÓŁDZIELONE (gdy licznik > 1).",
    code: `use std::{borrow::Cow, rc::Rc};

// Cow: „pożyczone albo własne” — lifetime 'a wiąże ze źródłem
fn przytnij(s: &str) -> Cow<str> {
    let t = s.trim();
    if t.len() == s.len() { Cow::Borrowed(s) } else { Cow::Borrowed(t) }   // nawet bez alokacji
}

// Rc::make_mut: „współdzielone albo jedyne” — brak lifetime, wielu właścicieli
let mut konfig = Rc::new(vec![String::from("a")]);
let migawka = Rc::clone(&konfig);              // ktoś trzyma starą wersję
Rc::make_mut(&mut konfig).push("b".into());    // klon, bo strong_count == 2
assert_eq!(migawka.len(), 1);
assert_eq!(konfig.len(), 2);

// Kiedy co wybrać:
// Cow<str>      — wynik funkcji zwykle równy wejściu (parsowanie, escapowanie)
// Rc/Arc + make_mut — trwałe, współdzielone migawki (undo, konfiguracja)
// String        — wynik prawie zawsze nowy: prościej zwrócić String`,
    points: [
      "`Cow` nie liczy referencji — to tylko enum, decyzja zapada przy tworzeniu i przy `to_mut()`.",
      "`Rc::make_mut` sprawdza licznik w czasie działania.",
    ],
  },
];

function WeakSection() {
  return (
    <Stack gap={14}>
      <Stack gap={6}>
        <H2 style={{ margin: 0 }}>Weak w praktyce</H2>
        <Text tone="secondary">
          <Rich text="Sześć realnych wzorców. Wspólny mianownik: obiekt ma kogoś ZNAĆ, ale nie decydować o jego życiu. Każdy przykład to kompletny, działający kod." />
        </Text>
      </Stack>
      <ExampleSwitcher stateKey="weak-ex" examples={WEAK_EXAMPLES} />
    </Stack>
  );
}

function CowSection() {
  return (
    <Stack gap={14}>
      <Stack gap={6}>
        <H2 style={{ margin: 0 }}>Wzorzec Cow (clone-on-write)</H2>
        <Text tone="secondary">
          <Rich text="`std::borrow::Cow` pozwala opóźnić (i często całkiem uniknąć) kopiowania: dopóki tylko czytasz, pracujesz na pożyczonych danych; pierwsza modyfikacja tworzy własną kopię." />
        </Text>
      </Stack>
      <ExampleSwitcher stateKey="cow-ex" examples={COW_EXAMPLES} />
    </Stack>
  );
}

// =====================================================================
// Sekcja: porównanie z C++
// =====================================================================
const CPP_COMMON: string[] = [
  "RAII: zasoby zwalniane deterministycznie w destruktorze / `Drop`, bez garbage collectora; zmienne lokalne niszczone w odwrotnej kolejności deklaracji.",
  "Ten sam podział własności: jeden właściciel (`unique_ptr` / `Box`), współdzielona własność z licznikiem (`shared_ptr` / `Rc`, `Arc`), słaby wskaźnik (`weak_ptr` / `Weak`).",
  "Ten sam algorytm liczenia referencji: liczniki silnych i słabych na stercie; wartość niszczona przy strong == 0, pamięć zwalniana przy weak == 0.",
  "Cykle silnych wskaźników wyciekają w obu językach — rozwiązaniem jest słaby wskaźnik w jednym kierunku.",
  "Przeciążona dereferencja: `operator*` / `operator->` w C++, `Deref` / `DerefMut` w Rust.",
  "„Zero-cost”: `unique_ptr` z domyślnym deleterem i `Box` mają rozmiar surowego wskaźnika i brak narzutu poza alokacją.",
  "Blokady jako strażnicy RAII (`lock_guard` / `MutexGuard`); ten sam model pamięci atomików (relaxed / acquire / release / seq_cst).",
];

const CPP_DIFF_ROWS: string[][] = [
  ["Użycie po przeniesieniu", "kompiluje się; `unique_ptr` jest null → UB / crash", "błąd kompilacji E0382"],
  ["Null", "`unique_ptr` / `shared_ptr` mogą być puste", "`Box`/`Rc`/`Arc` nigdy null; `Option<…>` bez narzutu"],
  ["Atomowość licznika", "`shared_ptr` zawsze atomowy (koszt także w 1 wątku)", "`Rc` nieatomowy, `Arc` atomowy; kompilator wybiera dozwolony"],
  ["Kopiowanie", "niejawne (konstruktor kopiujący zwiększa licznik)", "jawne `Rc::clone` / `Arc::clone`"],
  ["Mutacja współdzielonych danych", "dozwolona → możliwe wyścigi danych", "zabroniona; potrzebny `RefCell` / `Mutex` / atomik"],
  ["Mutex a dane", "osobno; łatwo zapomnieć o blokadzie", "`Mutex<T>` posiada dane; dostęp tylko przez strażnika"],
  ["Wiszące wskaźniki", "`get()`, `T&`, iteratory, `string_view` mogą przeżyć właściciela", "lifetimes i borrow checker blokują w kompilacji"],
  ["Bezpieczeństwo wątków", "dokumentacja i dyscyplina", "`Send` / `Sync` sprawdzane przez kompilator"],
  ["Rozmiar wspólnego wskaźnika", "`shared_ptr`: 16 B (obiekt + blok kontrolny)", "`Rc` / `Arc`: 8 B, zawsze jedna alokacja"],
  ["Polimorfizm", "vptr w obiekcie, cienki wskaźnik, `virtual ~Base()` wymagany", "vtable w grubym wskaźniku (16 B), `drop` zawsze w vtable"],
  ["Własny deleter / alokator", "`unique_ptr<T, D>`, alokator w `allocate_shared`", "typ-wrapper z `impl Drop`; API alokatorów niestabilne"],
  ["Wskaźnik do siebie", "`enable_shared_from_this`", "`Rc::new_cyclic` lub jawne przekazanie `Rc`"],
  ["Pożyczone-albo-własne", "brak; ręcznie `variant<string_view, string>`", "`Cow<'a, B>` w std, lifetime sprawdzany"],
  ["Konstruktor aliasujący", "`shared_ptr<U>(owner, &owner->pole)`", "brak; `Rc` + projekcja przez metodę"],
  ["Wewnętrzna mutowalność", "`mutable`, `const_cast` — bez sprawdzeń", "`Cell` / `RefCell` / `UnsafeCell` — sprawdzane"],
  ["Przenoszenie w pamięci", "konstruktor przenoszący może poprawić wskaźniki", "move = memcpy; typy samoodnoszące się wymagają `Pin`"],
];

const CPP_MAP_ROWS: string[][] = [
  ["std::unique_ptr<T>", "Box<T>"],
  ["std::unique_ptr<T[]>", "Box<[T]> lub Vec<T>"],
  ["std::make_unique / make_shared", "Box::new / Rc::new / Arc::new"],
  ["std::shared_ptr<T> (1 wątek)", "Rc<T>"],
  ["std::shared_ptr<T> (wiele wątków)", "Arc<T>"],
  ["std::weak_ptr<T>", "rc::Weak<T> / sync::Weak<T>"],
  ["shared_ptr<T> + std::mutex", "Arc<Mutex<T>>"],
  ["std::shared_mutex", "RwLock<T>"],
  ["std::lock_guard / unique_lock", "MutexGuard"],
  ["std::atomic<int>", "AtomicI32 (Arc<AtomicI32> do współdzielenia)"],
  ["std::atomic<std::shared_ptr<T>>", "ArcSwap<T> (crate arc-swap)"],
  ["pole mutable", "Cell<T> / RefCell<T>"],
  ["std::call_once / magic static", "OnceLock<T> / LazyLock<T>"],
  ["variant<string_view, string>", "Cow<'a, str>"],
  ["T* (może być null)", "Option<&T> / Option<NonNull<T>> / *const T"],
  ["T&", "&T / &mut T"],
  ["new / delete", "Box::new / drop (lub into_raw / from_raw)"],
  ["unique_ptr::release()", "Box::into_raw / Box::leak"],
  ["dynamic_pointer_cast<D>", "Rc<dyn Any>::downcast::<D>()"],
  ["enable_shared_from_this", "Rc::new_cyclic"],
  ["std::optional<T>", "Option<T>"],
];

function CppSection() {
  const theme = useHostTheme();
  return (
    <Stack gap={18}>
      <Stack gap={6}>
        <H2 style={{ margin: 0 }}>Porównanie z C++</H2>
        <Text tone="secondary">
          Smart pointery w Rust powstały z doświadczeń C++: idee są te same, ale Rust przenosi większość reguł
          („kto posiada”, „kto może pisać”, „czy wolno między wątkami”) z dokumentacji do systemu typów.
        </Text>
      </Stack>

      <Callout tone="info" title="W jednym zdaniu">
        <Rich text="C++ daje te same narzędzia, ale ufa programiście. Rust daje te same narzędzia i sprawdza w czasie kompilacji: użycie po przeniesieniu, wiszące referencje, wyścigi danych i to, czy typ wolno wysłać do innego wątku." />
      </Callout>

      <Grid columns="1fr 1.6fr" gap={24} align="start">
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Część wspólna</H3>
          {CPP_COMMON.map((c, i) => (
            <Row key={i} gap={8} align="start">
              <span style={{ color: theme.category.green, fontSize: 12, lineHeight: "20px" }}>✓</span>
              <Text size="small">
                <Rich text={c} />
              </Text>
            </Row>
          ))}
        </Stack>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Mapa: C++ → Rust</H3>
          <Table
            headers={["C++", "Rust"]}
            rows={CPP_MAP_ROWS.map(([a, b]) => [<Code key="a">{a}</Code>, <Code key="b">{b}</Code>])}
          />
        </Stack>
      </Grid>

      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Różnice</H3>
        <Table
          headers={["Aspekt", "C++", "Rust"]}
          rows={CPP_DIFF_ROWS.map(([a, c, r]) => [
            <Text key="a" size="small" weight="medium">
              {a}
            </Text>,
            <Text key="c" size="small" tone="secondary">
              <Rich text={c} />
            </Text>,
            <Text key="r" size="small">
              <Rich text={r} />
            </Text>,
          ])}
        />
      </Stack>
    </Stack>
  );
}

// =====================================================================
// Sekcja końcowa: operacje (tworzenie, odczyt, zapis, ...)
// =====================================================================
type OpKind = "Utwórz" | "Odczyt" | "Zapis" | "Modyfikacja" | "Pożycz" | "Klonuj" | "Wyjmij" | "Sprawdź";
type Op = { op: OpKind; code: string; note: string };
type OpsEntry = { id: string; type: string; summary: string; ops: Op[] };

const OPS: OpsEntry[] = [
  {
    id: "box",
    type: "Box<T>",
    summary: "Zachowuje się jak zwykła wartość `T` z jednym właścicielem — wszystkie operacje są dozwolone.",
    ops: [
      { op: "Utwórz", code: "let mut b = Box::new(5);\nlet s: Box<str> = \"abc\".into();\nlet d: Box<dyn Fn()> = Box::new(|| ());", note: "Alokacja na stercie. Konwersje: `Box<str>`, `Box<[T]>` z `String` / `Vec`." },
      { op: "Odczyt", code: "let x: i32 = *b;          // kopia (i32: Copy)\nprintln!(\"{b}\");\nlet n = s.len();          // auto-deref", note: "`*b` lub metody przez auto-deref." },
      { op: "Zapis", code: "*b = 10;", note: "Wymaga `let mut b`. Nowa wartość trafia w to samo miejsce na stercie." },
      { op: "Modyfikacja", code: "*b += 1;\nlet mut v = Box::new(vec![1]);\nv.push(2);                // DerefMut", note: "Przez `DerefMut` — jak na zwykłej zmiennej." },
      { op: "Pożycz", code: "let r: &i32 = &b;         // deref coercion\nlet m: &mut i32 = &mut b;\nfn f(x: &i32) {}  f(&b);", note: "Funkcje powinny przyjmować `&T`, nie `&Box<T>`." },
      { op: "Klonuj", code: "let c = b.clone();        // T: Clone", note: "Głęboka kopia: nowa alokacja i `T::clone`." },
      { op: "Wyjmij", code: "let w: i32 = *b;          // move z Boxa (unikalne!)\nlet raw = Box::into_raw(Box::new(1));\nlet s: &'static mut i32 = Box::leak(Box::new(2));", note: "Tylko `Box` pozwala przenieść wartość przez `*b`. `into_raw` / `leak` przekazują pamięć dalej." },
    ],
  },
  {
    id: "rc",
    type: "Rc<T>",
    summary: "Współdzielone i niezmienne. Zapis tylko gdy jesteś jedynym właścicielem, przez CoW (`make_mut`) albo przez `RefCell` w środku.",
    ops: [
      { op: "Utwórz", code: "let mut a = Rc::new(String::from(\"x\"));\nlet s: Rc<str> = Rc::from(\"abc\");\nlet v: Rc<[i32]> = vec![1, 2].into();", note: "Jedna alokacja: liczniki + wartość." },
      { op: "Odczyt", code: "println!(\"{} {}\", a, a.len());\nlet r: &String = &a;", note: "Tylko `&T` (Deref, bez DerefMut)." },
      { op: "Zapis", code: "// *a = ...;               // error[E0594]\nif let Some(m) = Rc::get_mut(&mut a) {\n    *m = String::from(\"y\");  // tylko gdy strong == 1, weak == 0\n}", note: "Bezpośrednio niemożliwy. `get_mut` zwraca `None`, gdy są inni właściciele." },
      { op: "Modyfikacja", code: "Rc::make_mut(&mut a).push('!');   // CoW: klon gdy współdzielone\n\nlet w = Rc::new(RefCell::new(vec![1]));\nw.borrow_mut().push(2);           // współdzielona mutacja", note: "`make_mut` wymaga `T: Clone`. Dla mutacji widocznej u wszystkich: `Rc<RefCell<T>>`." },
      { op: "Pożycz", code: "fn f(x: &str) {}  f(&a);\nfn g(x: &Rc<String>) {}          // gdy funkcja MOŻE sklonować", note: "Przekazuj `&T`; `&Rc<T>` tylko gdy callee potrzebuje własności warunkowo." },
      { op: "Klonuj", code: "let b = Rc::clone(&a);            // +1 licznik, bez kopii\nlet gleboka: String = (*a).clone(); // kopia danych", note: "`Rc::clone` jest tani. Głęboka kopia — jawnie przez `(*a).clone()`." },
      { op: "Wyjmij", code: "let s: Result<String, Rc<String>> = Rc::try_unwrap(a);\nlet s: Option<String> = Rc::into_inner(b);\nlet s: String = Rc::unwrap_or_clone(c);", note: "Bez klonowania tylko przy jednym właścicielu; `unwrap_or_clone` klonuje w przeciwnym razie." },
      { op: "Sprawdź", code: "Rc::strong_count(&a);\nRc::weak_count(&a);\nRc::ptr_eq(&a, &b);\nlet w = Rc::downgrade(&a);", note: "Liczniki, tożsamość, utworzenie `Weak`." },
    ],
  },
  {
    id: "weak",
    type: "Weak<T>",
    summary: "Nie posiada wartości i nie ma `Deref` — każdy dostęp idzie przez `upgrade()`, który może zwrócić `None`.",
    ops: [
      { op: "Utwórz", code: "let w: Weak<Wezel> = Rc::downgrade(&rc);\nlet pusty: Weak<Wezel> = Weak::new();     // bez alokacji\nlet x = Rc::new_cyclic(|ja| Wezel { ja: ja.clone() });", note: "Z istniejącego `Rc`, pusty, albo do samego siebie przez `new_cyclic`." },
      { op: "Odczyt", code: "if let Some(rc) = w.upgrade() {\n    println!(\"{}\", rc.nazwa);\n}\nlet n = w.upgrade().map(|r| r.nazwa.len());", note: "Tylko po `upgrade()`. `*w` nie istnieje." },
      { op: "Zapis", code: "if let Some(rc) = w.upgrade() {\n    rc.dzieci.borrow_mut().push(x);   // Weak<RefCell<..>> lub pole RefCell\n}", note: "Jak dla `Rc`: przez `RefCell` / `Mutex` wewnątrz." },
      { op: "Modyfikacja", code: "*wezel.rodzic.borrow_mut() = Rc::downgrade(&nowy);   // zmiana celu", note: "Zmiana tego, na co wskazuje `Weak` — pole `RefCell<Weak<T>>`." },
      { op: "Klonuj", code: "let w2 = w.clone();      // +1 licznik weak\nlet w3 = Weak::clone(&w);", note: "Klon słabego wskaźnika; nie wpływa na życie wartości." },
      { op: "Sprawdź", code: "w.strong_count() == 0;   // wartość już zniszczona?\nw.weak_count();\nWeak::ptr_eq(&w, &w2);", note: "Odpowiednik `weak_ptr::expired()` z C++." },
      { op: "Wyjmij", code: "let rc: Option<Rc<Wezel>> = w.upgrade();", note: "Wartości nie da się wyjąć z `Weak` — tylko odzyskać silny wskaźnik." },
    ],
  },
  {
    id: "arc",
    type: "Arc<T>",
    summary: "Jak `Rc`, ale z atomowym licznikiem — dla wątków. Mutacja przez `Mutex`, `RwLock` lub atomiki w środku.",
    ops: [
      { op: "Utwórz", code: "let dane = Arc::new(vec![1, 2, 3]);\nlet stan = Arc::new(Mutex::new(0));\nlet s: Arc<str> = Arc::from(\"tekst\");", note: "`T` musi być `Send + Sync`, by `Arc<T>` było `Send`." },
      { op: "Odczyt", code: "let d = Arc::clone(&dane);\nthread::spawn(move || println!(\"{}\", d.len()));", note: "Każdy wątek dostaje własny klon `Arc` i czyta `&T`." },
      { op: "Zapis", code: "*stan.lock().unwrap() = 42;\nArc::get_mut(&mut jedyny).map(|v| v.push(4));", note: "Przez `Mutex` / `RwLock` / atomik albo `get_mut` przy jednym właścicielu." },
      { op: "Modyfikacja", code: "*stan.lock().unwrap() += 1;\nArc::make_mut(&mut konfig).ustaw(\"x\");   // CoW", note: "`make_mut` = migawki konfiguracji bez blokad dla czytelników." },
      { op: "Pożycz", code: "thread::scope(|s| {\n    s.spawn(|| println!(\"{:?}\", &*dane));   // bez klonu Arc\n});", note: "W zakresowych wątkach wystarczy `&T`." },
      { op: "Klonuj", code: "let a2 = Arc::clone(&dane);    // atomowe +1", note: "Droższe niż `Rc::clone`; nie klonuj w gorących pętlach." },
      { op: "Wyjmij", code: "let v: Option<Vec<i32>> = Arc::into_inner(dane);\nlet n: i32 = Arc::into_inner(stan).unwrap().into_inner().unwrap();", note: "`into_inner` jest bezpieczne przy wyścigu wątków (w przeciwieństwie do `try_unwrap` w pętli)." },
    ],
  },
  {
    id: "cell",
    type: "Cell<T>",
    summary: "Mutacja przez `&self` przez podmianę całej wartości. Nigdy nie daje `&T` do środka — dlatego jest zawsze bezpieczny.",
    ops: [
      { op: "Utwórz", code: "let c = Cell::new(5);\nstruct S { licznik: Cell<u32> }", note: "Zero narzutu w pamięci." },
      { op: "Odczyt", code: "let x: i32 = c.get();      // T: Copy — kopia", note: "Dla typów nie-`Copy`: `take()` / `replace()`." },
      { op: "Zapis", code: "c.set(10);\nlet stara = c.replace(20);", note: "Działa przez `&c` (bez `mut`)." },
      { op: "Modyfikacja", code: "c.set(c.get() + 1);\nc.update(|x| x * 2);      // Rust 1.88+", note: "Odczyt-zmiana-zapis; brak referencji do środka." },
      { op: "Pożycz", code: "let mut c2 = Cell::new(1);\nlet m: &mut i32 = c2.get_mut();       // z &mut Cell\nlet cc: &Cell<i32> = Cell::from_mut(&mut zmienna);", note: "`&T` do środka nie istnieje; `&mut T` tylko z `&mut Cell`." },
      { op: "Klonuj", code: "let c3 = c.clone();       // T: Copy", note: "Nowa, niezależna komórka." },
      { op: "Wyjmij", code: "let v = c.into_inner();\nlet v = komorka.take();    // T: Default", note: "`into_inner` konsumuje komórkę." },
    ],
  },
  {
    id: "refcell",
    type: "RefCell<T>",
    summary: "Pożyczki sprawdzane w czasie działania: wiele `Ref` ALBO jeden `RefMut`. Złamanie reguły = panika.",
    ops: [
      { op: "Utwórz", code: "let c = RefCell::new(vec![1, 2]);\nlet wspolne = Rc::new(RefCell::new(Stan::default()));", note: "Najczęściej w `Rc<RefCell<T>>` lub jako pole struktury." },
      { op: "Odczyt", code: "let n = c.borrow().len();\nlet r: Ref<Vec<i32>> = c.borrow();\nlet proba = c.try_borrow();     // Result, bez paniki", note: "`Ref` zwalnia pożyczkę w `Drop`." },
      { op: "Zapis", code: "*c.borrow_mut() = vec![9];\nlet stara = c.replace(vec![]);\nlet wyjete = c.take();          // T: Default", note: "`replace` / `take` nie zostawiają żywego strażnika." },
      { op: "Modyfikacja", code: "c.borrow_mut().push(3);\n{\n    let mut g = c.borrow_mut();\n    g.push(4);\n    g.sort();\n}                               // RefMut zwolniony", note: "Kilka zmian — jeden strażnik w bloku." },
      { op: "Pożycz", code: "let pierwszy: Ref<i32> = Ref::map(c.borrow(), |v| &v[0]);\nlet mut c2 = RefCell::new(1);\nlet m: &mut i32 = c2.get_mut();   // bez sprawdzeń", note: "`Ref::map` zawęża pożyczkę do części; `get_mut` z `&mut RefCell`." },
      { op: "Klonuj", code: "let kopia = c.clone();           // RefCell<T>, T: Clone\nlet dane: Vec<i32> = c.borrow().clone();", note: "Klon panikuje, jeśli trwa `borrow_mut`." },
      { op: "Wyjmij", code: "let v: Vec<i32> = c.into_inner();\nlet v = Rc::try_unwrap(wspolne).ok().unwrap().into_inner();", note: "Z `Rc<RefCell<T>>`: najpierw `Rc`, potem `RefCell`." },
    ],
  },
  {
    id: "mutex",
    type: "Mutex<T> / RwLock<T>",
    summary: "Dane wewnątrz blokady. Każdy dostęp przez strażnika (`MutexGuard`, `RwLockReadGuard`, `RwLockWriteGuard`).",
    ops: [
      { op: "Utwórz", code: "let m = Arc::new(Mutex::new(vec![1]));\nlet l = Arc::new(RwLock::new(String::new()));\nstatic G: Mutex<u32> = Mutex::new(0);   // const fn", note: "Do współdzielenia między wątkami — w `Arc` lub `static`." },
      { op: "Odczyt", code: "let n = m.lock().unwrap().len();\nlet s = l.read().unwrap();          // wielu czytelników\nlet kopia = m.lock().unwrap().clone();", note: "Kopiuj dane i zwalniaj blokadę szybko." },
      { op: "Zapis", code: "*m.lock().unwrap() = vec![];\n*l.write().unwrap() = \"nowe\".into();", note: "`write()` czeka, aż wszyscy czytelnicy skończą." },
      { op: "Modyfikacja", code: "m.lock().unwrap().push(2);\n{\n    let mut g = m.lock().unwrap();\n    g.push(3);\n    g.retain(|x| *x > 1);\n}                                   // unlock", note: "Wiele zmian atomowo — jeden strażnik." },
      { op: "Pożycz", code: "if let Ok(g) = m.try_lock() { /* ... */ }\nlet mut m2 = Mutex::new(0);\nlet x: &mut i32 = m2.get_mut().unwrap();   // bez blokady", note: "`try_lock` nie czeka; `get_mut` z `&mut Mutex` bez kosztów." },
      { op: "Klonuj", code: "// m.clone()  — Mutex nie jest Clone\nlet uchwyt = Arc::clone(&m);       // współdziel\nlet dane = m.lock().unwrap().clone(); // skopiuj zawartość", note: "Klonujesz `Arc` (uchwyt) lub dane, nie samą blokadę." },
      { op: "Wyjmij", code: "let v = Arc::into_inner(m).unwrap().into_inner().unwrap();\nlet v = mem::take(&mut *m.lock().unwrap());", note: "`into_inner()` zwraca `Err`, jeśli mutex został zatruty." },
    ],
  },
  {
    id: "once",
    type: "OnceCell / OnceLock / LazyLock",
    summary: "Zapis jeden raz, potem tylko odczyt `&T`. Idealne do konfiguracji i leniwej inicjalizacji.",
    ops: [
      { op: "Utwórz", code: "static KONFIG: OnceLock<String> = OnceLock::new();\nstatic RE: LazyLock<Regex> = LazyLock::new(|| Regex::new(\"..\").unwrap());\nlet c: OnceCell<u32> = OnceCell::new();", note: "`Lock` — wielowątkowe, `Cell` — jednowątkowe." },
      { op: "Odczyt", code: "let k: Option<&String> = KONFIG.get();\nlet v: &u32 = c.get_or_init(|| 42);\nRE.is_match(\"abc\");                   // LazyLock: Deref", note: "`get_or_init` inicjalizuje tylko raz, nawet przy wyścigu wątków." },
      { op: "Zapis", code: "KONFIG.set(\"prod\".into()).unwrap();   // Err przy drugim razie", note: "Dokładnie jeden udany zapis." },
      { op: "Modyfikacja", code: "let mut c = OnceCell::new();\nc.set(1).unwrap();\n*c.get_mut().unwrap() += 1;           // tylko z &mut\nlet stare = c.take();                 // reset", note: "Przez `&self` niemożliwa; z `&mut` — tak." },
      { op: "Klonuj", code: "let c2 = c.clone();                   // OnceCell<T: Clone>", note: "Statyczne komórki nie są klonowane — współdziel przez referencję." },
      { op: "Wyjmij", code: "let v: Option<u32> = c.into_inner();", note: "Konsumuje komórkę." },
    ],
  },
  {
    id: "cow",
    type: "Cow<'a, B>",
    summary: "Pożyczone albo własne. Odczyt przez `Deref`, zapis przez `to_mut()` (klon przy pierwszym zapisie do `Borrowed`).",
    ops: [
      { op: "Utwórz", code: "let a: Cow<str> = Cow::Borrowed(\"x\");\nlet b: Cow<str> = Cow::Owned(String::from(\"y\"));\nlet c: Cow<str> = \"z\".into();          // Borrowed\nlet d: Cow<[i32]> = vec![1].into();   // Owned", note: "`From<&B>` → `Borrowed`, `From<B::Owned>` → `Owned`." },
      { op: "Odczyt", code: "println!(\"{} {}\", a, a.len());\nlet s: &str = &a;\nmatch &a { Cow::Borrowed(_) => {}, Cow::Owned(_) => {} }", note: "Przezroczysty `Deref<Target = B>`." },
      { op: "Zapis", code: "let mut e: Cow<str> = Cow::Borrowed(\"x\");\n*e.to_mut() = String::from(\"nowe\");\ne = Cow::Borrowed(\"albo podmień cały\");", note: "Brak `DerefMut` — zapis tylko przez `to_mut()` lub przypisanie." },
      { op: "Modyfikacja", code: "e.to_mut().push('!');      // Borrowed -> klon -> Owned\ne.to_mut().push('?');      // już Owned: bez kopii", note: "Klon następuje najwyżej raz." },
      { op: "Pożycz", code: "let r: &str = e.as_ref();\nfn f(x: &str) {}  f(&e);\nlet widok: Cow<str> = Cow::Borrowed(&*e);", note: "Zawsze można pożyczyć jako `&B`." },
      { op: "Klonuj", code: "let k = a.clone();         // Borrowed: kopiuje referencję\nlet k2 = b.clone();        // Owned: kopiuje dane", note: "Klon zachowuje wariant." },
      { op: "Wyjmij", code: "let s: String = e.into_owned();   // Owned: bez kopii, Borrowed: klon", note: "Zawsze daje typ posiadany." },
    ],
  },
];

function opColor(theme: ReturnType<typeof useHostTheme>, op: OpKind): string {
  switch (op) {
    case "Utwórz": return theme.accent.primary;
    case "Odczyt": return theme.category.green;
    case "Zapis": return theme.category.orange;
    case "Modyfikacja": return theme.category.red;
    case "Pożycz": return theme.category.purple;
    case "Klonuj": return theme.category.blue;
    case "Wyjmij": return theme.category.cyan;
    default: return theme.text.secondary;
  }
}

const OPS_MATRIX: string[][] = [
  ["Box<T>", "`Box::new`", "`*b`, auto-deref", "tak (`*b = ..`, `mut`)", "`&b` → `&T`", "głęboka kopia", "`*b` (move)"],
  ["Rc<T>", "`Rc::new`", "`&T` (Deref)", "tylko `get_mut` / `make_mut` / `RefCell`", "`&a` → `&T`", "`Rc::clone` (+1)", "`try_unwrap` / `into_inner`"],
  ["Weak<T>", "`Rc::downgrade`", "`upgrade()?`", "przez `upgrade()` + `RefCell`", "—", "`w.clone()` (+1 weak)", "nie (tylko `upgrade`)"],
  ["Arc<T>", "`Arc::new`", "`&T` (Deref)", "`Mutex` / `RwLock` / atomik", "`&a`, `thread::scope`", "`Arc::clone` (atomowe)", "`Arc::into_inner`"],
  ["Cell<T>", "`Cell::new`", "`get()` (Copy)", "`set` / `replace` przez `&`", "brak `&T`", "`clone` (Copy)", "`into_inner` / `take`"],
  ["RefCell<T>", "`RefCell::new`", "`borrow()`", "`borrow_mut()` przez `&`", "`Ref::map`", "`clone` (T: Clone)", "`into_inner`"],
  ["Mutex<T>", "`Mutex::new`", "`lock()`", "`lock()`", "`get_mut` (z `&mut`)", "nie (klonuj `Arc`)", "`into_inner`"],
  ["OnceLock<T>", "`OnceLock::new`", "`get()` / `get_or_init`", "jeden `set()`", "`&T`", "—", "`into_inner`"],
  ["Cow<B>", "`Borrowed` / `Owned` / `.into()`", "Deref", "`to_mut()` (CoW)", "`as_ref()`", "zachowuje wariant", "`into_owned()`"],
];

function OpsSection() {
  const theme = useHostTheme();
  const [id, setId] = useCanvasState<string>("ops-type", "rc");
  const E = OPS.find((o) => o.id === id) ?? OPS[0];

  return (
    <Stack gap={16}>
      <Stack gap={6}>
        <H2 style={{ margin: 0 }}>Operacje: tworzenie, odczyt, zapis, modyfikacja, pożyczanie, klonowanie</H2>
        <Text tone="secondary">
          Praktyczna ściągawka dla każdego typu: jak go utworzyć, jak czytać, czy i jak można pisać, jak pożyczyć, co
          robi klon i jak odzyskać wartość ze środka.
        </Text>
      </Stack>

      <Row gap={6} wrap>
        {OPS.map((o) => (
          <Pill key={o.id} active={o.id === E.id} onClick={() => setId(o.id)}>
            {o.type}
          </Pill>
        ))}
      </Row>

      <Callout tone="info" title={E.type}>
        <Rich text={E.summary} />
      </Callout>

      <Stack gap={10}>
        {E.ops.map((o, i) => (
          <Grid key={i} columns="110px 1.5fr 1fr" gap={12} align="start">
            <div
              style={{
                fontFamily: MONO,
                fontSize: 12,
                padding: "6px 8px",
                borderLeft: `3px solid ${opColor(theme, o.op)}`,
                color: opColor(theme, o.op),
              }}
            >
              {o.op}
            </div>
            <CodeBlock block={{ code: o.code }} />
            <Text size="small" tone="secondary" style={{ paddingTop: 6 }}>
              <Rich text={o.note} />
            </Text>
          </Grid>
        ))}
      </Stack>

      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Wszystkie typy w jednej tabeli</H3>
        <Table
          headers={["Typ", "Utwórz", "Odczyt", "Zapis / modyfikacja", "Pożycz", "Klonuj", "Wyjmij T"]}
          rows={OPS_MATRIX.map(([t, ...rest]) => [
            <Code key="t">{t}</Code>,
            ...rest.map((c, j) => (
              <Text key={j} size="small">
                <Rich text={c} />
              </Text>
            )),
          ])}
        />
      </Stack>
    </Stack>
  );
}

// =====================================================================
// Strona
// =====================================================================
const VIZ = [
  { id: "rc", name: "Liczniki Rc / Weak", desc: "Śledź strong/weak krok po kroku aż do zwolnienia pamięci." },
  { id: "refcell", name: "Licznik pożyczeń RefCell", desc: "Pożyczaj i zwalniaj — zobacz, kiedy RefCell panikuje." },
  { id: "layout", name: "Układ w pamięci", desc: "Co jest na stosie, co na stercie i ile to kosztuje (także shared_ptr i Cow)." },
  { id: "choose", name: "Który wskaźnik wybrać?", desc: "Odpowiedz na pytania i dostań zalecany typ oraz odpowiednik w C++." },
  { id: "cpp", name: "C++ vs Rust", desc: "Ten sam problem w obu językach, obok siebie." },
];

const INTRO =
  "Od podstaw do poziomu eksperta. Smart pointery łączą trzy pytania: kto POSIADA dane (`Box`, `Rc`, `Arc`, `Cow`), kto może je ZMIENIAĆ (`Cell`, `RefCell`, `Mutex`) i kiedy zostaną ZWOLNIONE (`Drop`). Przy każdym temacie znajdziesz też porównanie z C++, a na końcu ściągawkę operacji dla każdego typu.";
const MENTAL =
  "`Box` to klucz do mieszkania z jednym właścicielem. `Rc` to klucze dorobione dla współlokatorów — mieszkanie jest sprzątane, gdy ostatni odda klucz. `Weak` to numer telefonu do mieszkania: można sprawdzić, czy ktoś tam jeszcze mieszka (`upgrade`), ale on nikogo tam nie trzyma. `Arc` to te same klucze w bezpiecznej skrytce dostępnej z wielu budynków (wątków). `RefCell` i `Mutex` to grafik łazienki: wiele osób może czytać, ale tylko jedna naraz może coś zmieniać. `Cow` to pożyczona książka: czytasz za darmo, a kserujesz dopiero, gdy chcesz w niej pisać.";

export default function SmartPointersGuide() {
  const theme = useHostTheme();
  const [level, setLevel] = useCanvasState<string>("level", "Początkujący");
  const [subject, setSubject] = useCanvasState<string>("subject", "Wszystkie");
  const [viz, setViz] = useCanvasState<string>("viz", "rc");

  const concepts = [
    { kw: "Box<T>", title: "Jeden właściciel", desc: "Wartość na stercie. Typy rekurencyjne, `dyn Trait`, duże dane. C++: `unique_ptr`." },
    { kw: "Rc<T> / Weak<T>", title: "Wielu właścicieli", desc: "Liczenie referencji w jednym wątku. `Weak` zrywa cykle. C++: `shared_ptr` / `weak_ptr`." },
    { kw: "Arc<T>", title: "Wiele wątków", desc: "Atomowy licznik. Z `Mutex` / `RwLock` do mutacji." },
    { kw: "Cell / RefCell", title: "Wewnętrzna mutowalność", desc: "Zmiana przez `&T`, reguły sprawdzane w czasie działania. C++: `mutable`." },
    { kw: "Cow<'a, B>", title: "Pożyczone albo własne", desc: "Kopia dopiero przy pierwszym zapisie. C++: `variant<string_view, string>`." },
  ];

  const visible = TOPICS.filter(
    (t) => (level === "Wszystkie" || t.level === level) && (subject === "Wszystkie" || t.subject === subject),
  );

  const compareRows: string[][] = [
    ["Box<T>", "1", "tak (jeśli T: Send)", "przez `&mut`", "alokacja", "unique_ptr<T>"],
    ["Rc<T>", "wielu", "nie", "nie (tylko `&T`)", "licznik +/-", "shared_ptr<T> (1 wątek)"],
    ["Arc<T>", "wielu", "tak", "nie (tylko `&T`)", "licznik atomowy", "shared_ptr<T>"],
    ["Weak<T>", "0 (nie posiada)", "jak Rc/Arc", "nie", "`upgrade()` → Option", "weak_ptr<T>"],
    ["Cell<T>", "—", "Send, nie Sync", "`get`/`set` (Copy)", "zero", "mutable T"],
    ["RefCell<T>", "—", "Send, nie Sync", "`borrow_mut()`", "flaga, panika", "mutable T (bez sprawdzeń)"],
    ["Mutex<T>", "—", "tak", "`lock()`", "blokada", "std::mutex + T"],
    ["RwLock<T>", "—", "tak", "`write()`", "blokada R/W", "std::shared_mutex + T"],
    ["OnceLock<T>", "—", "tak", "jeden zapis", "jednorazowa inicjalizacja", "std::call_once"],
    ["Cow<'a, B>", "pożycza lub 1", "jak &B / B::Owned", "`to_mut()` (klon raz)", "sprawdzenie wariantu", "variant<string_view, string>"],
  ];

  const traitRows: string[][] = [
    ["Deref", "`*x`, wywołania metod, deref coercion (`&Box<T>` → `&T`)"],
    ["DerefMut", "`*x = ...`, metody `&mut self` przez wskaźnik"],
    ["Drop", "sprzątanie przy wyjściu z zakresu (RAII)"],
    ["Clone", "dla `Rc`/`Arc`: tylko +1 do licznika"],
    ["Send", "wolno przenieść do innego wątku"],
    ["Sync", "wolno współdzielić `&T` między wątkami"],
    ["ToOwned", "„pożyczone → własne” (`str` → `String`); podstawa `Cow`"],
    ["AsRef / Borrow", "ogólne funkcje przyjmujące `T` lub wskaźnik na `T`"],
  ];

  const errRows: string[][] = [
    ["E0072", "recursive type has infinite size", "Owiń pole rekurencyjne w `Box<T>`"],
    ["E0596", "cannot borrow data in an `Rc` as mutable", "`Rc<RefCell<T>>` lub `Rc::make_mut`"],
    ["E0507", "cannot move out of an `Rc`", "`Rc::try_unwrap` / `into_inner`, albo `clone()`"],
    ["E0277", "`Rc<T>` cannot be sent between threads safely", "Zamień na `Arc<T>`"],
    ["E0277", "`RefCell<T>` cannot be shared between threads safely", "Zamień na `Mutex<T>` / `RwLock<T>`"],
    ["E0599", "no method named `x` found for `Weak<T>`", "Najpierw `w.upgrade()` — `Weak` nie ma `Deref`"],
    ["E0596", "cannot borrow data in dereference of `Cow` as mutable", "Użyj `c.to_mut()` zamiast `&mut *c`"],
    ["E0040", "explicit destructor calls not allowed", "Użyj `drop(x)` zamiast `x.drop()`"],
    ["panic", "already borrowed: BorrowMutError", "Skróć życie `Ref`/`RefMut`, użyj `try_borrow_mut`"],
    ["panic", "PoisonError", "Wątek spanikował z blokadą; obsłuż `Err` lub `into_inner()`"],
    ["zawieszenie", "deadlock (brak komunikatu)", "Stała kolejność blokad, krótko żyjące strażniki"],
    ["wyciek", "cykl `Rc` ↔ `Rc` (brak komunikatu)", "Jeden kierunek przez `Weak<T>`"],
  ];

  return (
    <Stack gap={28} style={{ padding: 4, maxWidth: 1100 }}>
      <Stack gap={8}>
        <H1>Smart pointery w Rust: Box, Rc, Weak, Arc, RefCell, Cow i reszta</H1>
        <Text tone="secondary">
          <Rich text={INTRO} />
        </Text>
      </Stack>

      <Grid columns={5} gap={18}>
        {concepts.map((c) => (
          <Stack key={c.kw} gap={6} style={{ borderTop: `2px solid ${theme.accent.primary}`, paddingTop: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 14, color: theme.accent.primary }}>{c.kw}</span>
            <Text weight="semibold">{c.title}</Text>
            <Text size="small" tone="secondary">
              <Rich text={c.desc} />
            </Text>
          </Stack>
        ))}
      </Grid>

      <Callout tone="info" title="Model myślowy: klucze do mieszkania">
        <Rich text={MENTAL} />
      </Callout>

      <Card>
        <CardHeader trailing={<Text size="small" tone="tertiary">{VIZ.find((v) => v.id === viz)?.desc}</Text>}>
          Interaktywne wizualizacje
        </CardHeader>
        <CardBody>
          <Stack gap={16}>
            <Row gap={6} wrap>
              {VIZ.map((v) => (
                <Pill key={v.id} active={v.id === viz} onClick={() => setViz(v.id)}>
                  {v.name}
                </Pill>
              ))}
            </Row>
            <Divider />
            {viz === "rc" && <RcViz />}
            {viz === "refcell" && <RefCellViz />}
            {viz === "layout" && <LayoutViz />}
            {viz === "choose" && <ChooserViz />}
            {viz === "cpp" && <CppViz />}
          </Stack>
        </CardBody>
      </Card>

      <Stack gap={14}>
        <Row justify="space-between" align="center" wrap>
          <H2 style={{ margin: 0 }}>Ścieżka nauki</H2>
          <Row gap={6} wrap>
            {["Wszystkie", ...LEVELS].map((l) => (
              <Pill key={l} active={level === l} onClick={() => setLevel(l)}>
                {l === "Wszystkie" ? "Wszystkie poziomy" : l}
              </Pill>
            ))}
          </Row>
        </Row>
        <Row gap={6} wrap>
          <Text size="small" tone="tertiary" style={{ marginRight: 4 }}>
            Temat:
          </Text>
          {["Wszystkie", ...SUBJECTS].map((s) => (
            <Pill key={s} size="sm" active={subject === s} onClick={() => setSubject(s)}>
              {s === "Wszystkie" ? "Wszystkie" : `${s} · ${TOPICS.filter((t) => t.subject === s).length}`}
            </Pill>
          ))}
        </Row>
        <Divider />
        {LEVELS.filter((l) => visible.some((t) => t.level === l)).map((l) => (
          <Stack key={l} gap={26}>
            {level === "Wszystkie" && (
              <Text weight="semibold" tone="tertiary" size="small" style={{ textTransform: "uppercase", letterSpacing: 1 }}>
                {l}
              </Text>
            )}
            {visible
              .filter((t) => t.level === l)
              .map((t) => (
                <TopicView key={t.id} topic={t} index={TOPICS.indexOf(t)} />
              ))}
          </Stack>
        ))}
        {visible.length === 0 && (
          <Text tone="secondary">Brak tematów dla tej kombinacji — wybierz inny poziom lub temat.</Text>
        )}
      </Stack>

      <Divider />

      <WeakSection />

      <Divider />

      <CowSection />

      <Divider />

      <CppSection />

      <Divider />

      <H2 style={{ margin: 0 }}>Ściągawki</H2>
      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Porównanie typów</H3>
        <Table
          headers={["Typ", "Właściciele", "Między wątkami", "Mutacja", "Koszt", "C++"]}
          rows={compareRows.map(([t, o, th, mu, c, cpp]) => [
            <Code key="t">{t}</Code>,
            o,
            th,
            <Text key="m" size="small">
              <Rich text={mu} />
            </Text>,
            <Text key="c" size="small">
              <Rich text={c} />
            </Text>,
            <Code key="cpp">{cpp}</Code>,
          ])}
        />
      </Stack>

      <Grid columns={2} gap={20}>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Traity, które warto znać</H3>
          <Table
            headers={["Trait", "Co daje"]}
            rows={traitRows.map(([a, b]) => [
              <Code key="a">{a}</Code>,
              <Text key="b" size="small">
                <Rich text={b} />
              </Text>,
            ])}
          />
        </Stack>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Typowe kombinacje</H3>
          <Table
            headers={["Kombinacja", "Zastosowanie"]}
            rows={[
              ["Rc<RefCell<T>>", "współdzielony, mutowalny stan w jednym wątku"],
              ["Arc<Mutex<T>>", "współdzielony, mutowalny stan między wątkami"],
              ["Arc<RwLock<T>>", "dużo odczytów, mało zapisów"],
              ["Rc<T> + Weak<T>", "drzewa z rodzicem, grafy, cache, obserwatorzy"],
              ["HashMap<K, Weak<T>>", "cache, który nie trzyma zasobów przy życiu"],
              ["Box<dyn Trait>", "kolekcje różnych typów, fabryki"],
              ["Pin<Box<dyn Future>>", "przechowywanie i rekurencja async"],
              ["Arc<str> / Rc<[T]>", "tanie, niezmienne współdzielone dane"],
              ["Cow<'static, str>", "nazwy i komunikaty: zwykle literał, czasem format!"],
            ].map(([a, b]) => [<Code key="a">{a}</Code>, b])}
          />
        </Stack>
      </Grid>

      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Błędy i problemy, które spotkasz</H3>
        <Table
          headers={["Kod", "Komunikat", "Typowa poprawka"]}
          rows={errRows.map(([code, msg, fix]) => [
            <Code key="c">{code}</Code>,
            <Text key="m" size="small">
              <Rich text={msg} />
            </Text>,
            <Text key="f" size="small">
              <Rich text={fix} />
            </Text>,
          ])}
        />
      </Stack>

      <Divider />

      <OpsSection />
    </Stack>
  );
}
