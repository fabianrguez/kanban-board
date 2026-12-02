import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { KanbanBoard } from "./KanbanBoard";
import type { Board } from "./types";

const initial = (): Board => ({
  columns: [
    { id: "todo", title: "Todo", cards: [{ id: "1", title: "Write docs" }] },
    { id: "done", title: "Done", cards: [] },
  ],
});

beforeEach(() => localStorage.clear());

describe("KanbanBoard", () => {
  it("renders columns and cards", () => {
    render(<KanbanBoard defaultBoard={initial()} />);
    expect(screen.getByText("Write docs")).toBeInTheDocument();
    expect(screen.getByText("No cards")).toBeInTheDocument();
  });

  it("hides add/edit/remove controls by default", () => {
    render(<KanbanBoard defaultBoard={initial()} />);
    expect(screen.queryByText("+ Add card")).not.toBeInTheDocument();
    expect(screen.queryByText("+ Add column")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Delete Write docs")).not.toBeInTheDocument();
  });

  it("adds a card and fires callbacks", async () => {
    const onCardAdd = vi.fn();
    const onChange = vi.fn();
    render(<KanbanBoard allowAddCard defaultBoard={initial()} onCardAdd={onCardAdd} onChange={onChange} />);
    await userEvent.click(screen.getAllByText("+ Add card")[1]);
    await userEvent.type(screen.getByLabelText("New card title"), "New{Enter}");
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(onCardAdd).toHaveBeenCalledWith(expect.objectContaining({ title: "New" }), "done");
    expect(onChange).toHaveBeenCalled();
  });

  it("removes a card", async () => {
    const onCardRemove = vi.fn();
    render(<KanbanBoard allowRemove defaultBoard={initial()} onCardRemove={onCardRemove} />);
    await userEvent.click(screen.getByLabelText("Delete Write docs"));
    expect(screen.queryByText("Write docs")).not.toBeInTheDocument();
    expect(onCardRemove).toHaveBeenCalled();
  });

  it("accepts custom labels", () => {
    render(<KanbanBoard allowAddCard defaultBoard={initial()} labels={{ addCard: "+ Añadir tarjeta", emptyColumn: "Sin tarjetas" }} />);
    expect(screen.getAllByText("+ Añadir tarjeta")).toHaveLength(2);
    expect(screen.getByText("Sin tarjetas")).toBeInTheDocument();
  });

  it("uses renderCard and classNames", () => {
    render(
      <KanbanBoard
        defaultBoard={initial()}
        classNames={{ card: "bg-red-500" }}
        renderCard={({ card }) => <b>custom {card.title}</b>}
      />,
    );
    expect(screen.getByText("custom Write docs")).toBeInTheDocument();
    expect(document.querySelector("[data-card-id='1']")).toHaveClass("bg-red-500");
  });

  it("persists to localStorage", async () => {
    render(<KanbanBoard allowRemove defaultBoard={initial()} storage={{ load: () => null, save: (b) => localStorage.setItem("k", JSON.stringify(b)) }} />);
    await userEvent.click(screen.getByLabelText("Delete Write docs"));
    expect(JSON.parse(localStorage.getItem("k")!).columns[0].cards).toHaveLength(0);
  });

  it("loads from an async storage adapter and saves changes", async () => {
    const save = vi.fn();
    const remote = { columns: [{ id: "c", title: "Remote", cards: [{ id: "x", title: "Remote card" }] }] };
    const storage = { load: async () => remote, save };
    render(<KanbanBoard allowRemove defaultBoard={initial()} storage={storage} />);
    expect(await screen.findByText("Remote card")).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("Delete Remote card"));
    expect(save).toHaveBeenCalledOnce();
    expect(save.mock.calls[0][0].columns[0].cards).toHaveLength(0);
  });

  it("respects controlled mode", async () => {
    const onChange = vi.fn();
    render(<KanbanBoard allowRemove board={initial()} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Delete Write docs"));
    expect(onChange).toHaveBeenCalled();
    expect(screen.getByText("Write docs")).toBeInTheDocument();
  });
});
